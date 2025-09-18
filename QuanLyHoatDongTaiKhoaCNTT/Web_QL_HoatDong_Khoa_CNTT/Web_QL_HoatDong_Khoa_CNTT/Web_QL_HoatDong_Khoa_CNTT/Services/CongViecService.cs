using Microsoft.EntityFrameworkCore;
using System.ComponentModel;
using System.Globalization;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using OfficeOpenXml;
using System.IO;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class CongViecService : ICongViecService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;

        public CongViecService(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        public async Task<List<CongViecDto>> GetAllTasksAsync(string filter)
        {
            var query = _context.CongViec
                .Include(cv => cv.NguoiGiaoND)
                .Include(cv => cv.CongViecNguoiDungs)
                .ThenInclude(c => c.NguoiDung)
                .AsQueryable();

            if (filter == "assigned")
            {
                query = query.Where(cv => cv.CongViecNguoiDungs.Any());
            }
            else if (filter == "unassigned")
            {
                query = query.Where(cv => !cv.CongViecNguoiDungs.Any());
            }

            var tasks = await query.ToListAsync();
            return tasks.Select(cv => MapToCongViecDto(cv)).ToList();
        }

        public async Task<CongViecDto> GetTaskByIdAsync(string taskId)
        {
            var task = await _context.CongViec
                .Include(cv => cv.NguoiGiaoND)
                .Include(cv => cv.CongViecNguoiDungs)
                .ThenInclude(c => c.NguoiDung)
                .FirstOrDefaultAsync(cv => cv.MaCongViec == taskId);

            if (task == null)
            {
                throw new KeyNotFoundException("Công việc không tồn tại.");
            }

            return MapToCongViecDto(task);
        }

        public async Task<CongViecDto> GetDetailedTaskByIdAsync(string taskId)
        {
            var task = await _context.CongViec
                .Include(cv => cv.NguoiGiaoND)
                .Include(cv => cv.CongViecNguoiDungs)
                .ThenInclude(c => c.NguoiDung)
                .Include(cv => cv.ChiTietCongViecs)
                .FirstOrDefaultAsync(cv => cv.MaCongViec == taskId);

            if (task == null)
            {
                throw new KeyNotFoundException("Công việc không tồn tại.");
            }

            return MapToCongViecDto(task);
        }

        public async Task<List<NguoiDungSimpleDto>> GetAllUsersAsync()
        {
            var users = await _context.NguoiDung.ToListAsync();
            return users.Select(u => new NguoiDungSimpleDto
            {
                MaNguoiDung = u.MaNguoiDung,
                HoTen = u.HoTen
            }).ToList();
        }

        public async Task<string> AssignTaskAsync(PhanCongRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.MaCongViec) || request.DanhSachMaNguoiDung == null || !request.DanhSachMaNguoiDung.Any())
            {
                throw new ArgumentException("Dữ liệu phân công không hợp lệ.");
            }

            var task = await _context.CongViec.FindAsync(request.MaCongViec);
            if (task == null)
            {
                throw new KeyNotFoundException("Công việc không tồn tại.");
            }

            var invalidUsers = request.DanhSachMaNguoiDung
                .Where(id => !_context.NguoiDung.Any(u => u.MaNguoiDung == id))
                .ToList();
            if (invalidUsers.Any())
            {
                throw new ArgumentException($"Người dùng không tồn tại: {string.Join(", ", invalidUsers)}");
            }

            var existingAssignments = await _context.CongViecNguoiDung
                .Where(c => c.MaCongViec == request.MaCongViec)
                .ToListAsync();
            _context.CongViecNguoiDung.RemoveRange(existingAssignments);

            DateOnly? ngayHetHan = null;
            if (!string.IsNullOrEmpty(request.NgayHetHan))
            {
                var formats = new[] { "yyyy-MM-dd", "dd-MM-yyyy" };
                if (!DateOnly.TryParseExact(request.NgayHetHan, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out DateOnly parsedDate))
                {
                    throw new ArgumentException($"Định dạng ngày hết hạn không hợp lệ: '{request.NgayHetHan}'. Sử dụng yyyy-MM-dd hoặc dd-MM-yyyy.");
                }
                ngayHetHan = parsedDate;
            }

            var newAssignments = request.DanhSachMaNguoiDung.Select(userId => new CongViecNguoiDung
            {
                MaCongViec = request.MaCongViec,
                MaNguoiDung = userId,
                NgayHetHan = ngayHetHan
            }).ToList();

            _context.CongViecNguoiDung.AddRange(newAssignments);
            await _context.SaveChangesAsync();

            return "Phân công thành công.";
        }

        public async Task<string> CreateTaskAsync(string maNguoiGiao, CreateCongViecRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.TieuDe) || string.IsNullOrEmpty(request.MoTa) || string.IsNullOrEmpty(request.NgayGiao))
            {
                throw new ArgumentException("Dữ liệu công việc không hợp lệ.");
            }

            if (!await _context.NguoiDung.AnyAsync(u => u.MaNguoiDung == maNguoiGiao))
            {
                throw new ArgumentException("Người giao không tồn tại.");
            }

            if (!string.IsNullOrEmpty(request.MaBoMon) && !await _context.BoMon.AnyAsync(bm => bm.MaBoMon == request.MaBoMon))
            {
                throw new ArgumentException("Bộ môn không tồn tại.");
            }

            var formats = new[] { "yyyy-MM-dd", "dd-MM-yyyy" };
            if (!DateOnly.TryParseExact(request.NgayGiao, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out DateOnly ngayGiao))
            {
                throw new ArgumentException($"Định dạng ngày giao không hợp lệ: '{request.NgayGiao}'. Sử dụng yyyy-MM-dd hoặc dd-MM-yyyy.");
            }

            var task = new CongViec
            {
                MaCongViec = "CV" + Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper(),
                TieuDe = request.TieuDe,
                MoTa = request.MoTa,
                NgayGiao = ngayGiao,
                NguoiGiao = maNguoiGiao,
                MaBoMon = request.MaBoMon
            };

            _context.CongViec.Add(task);
            await _context.SaveChangesAsync();

            return "Thêm công việc thành công.";
        }

        public async Task<string> CreateProgressReportAsync(CreateChiTietCongViecRequest request)
        {
            if (request == null || string.IsNullOrEmpty(request.MaCongViec))
            {
                throw new ArgumentException("Dữ liệu báo cáo tiến độ không hợp lệ.");
            }

            var task = await _context.CongViec.FindAsync(request.MaCongViec);
            if (task == null)
            {
                throw new KeyNotFoundException("Công việc không tồn tại.");
            }

            if (request.TrangThai && request.PhanTramHoanThanh != 100)
            {
                throw new ArgumentException("Trạng thái 'Hoàn thành' yêu cầu phần trăm hoàn thành phải là 100%.");
            }
            if (!request.TrangThai && request.PhanTramHoanThanh == 100)
            {
                throw new ArgumentException("Trạng thái 'Đang tiến hành' không thể có phần trăm hoàn thành 100%.");
            }

            string? filePath = null;

            if (request.FileDinhKem != null && request.FileDinhKem.Length > 0)
            {
                var uploadsFolder = Path.Combine(_env.WebRootPath, "uploads");
                if (!Directory.Exists(uploadsFolder))
                    Directory.CreateDirectory(uploadsFolder);

                var uniqueFileName = Guid.NewGuid() + Path.GetExtension(request.FileDinhKem.FileName);
                var fullPath = Path.Combine(uploadsFolder, uniqueFileName);

                using (var stream = new FileStream(fullPath, FileMode.Create))
                {
                    await request.FileDinhKem.CopyToAsync(stream);
                }

                filePath = "/uploads/" + uniqueFileName;
            }

            var chiTietCongViec = new ChiTietCongViec
            {
                MaChiTietCongViec = "CT" + Guid.NewGuid().ToString("N").Substring(0, 8).ToUpper(),
                MaCongViec = request.MaCongViec,
                TrangThai = request.TrangThai,
                TienDo = request.TienDo,
                PhanTramHoanThanh = request.PhanTramHoanThanh,
                DuongDanFile = filePath,
                GiaiDoan = request.GiaiDoan
            };

            _context.ChiTietCongViec.Add(chiTietCongViec);
            await _context.SaveChangesAsync();

            return $"Báo cáo tiến độ được tạo thành công. Mã: {chiTietCongViec.MaChiTietCongViec}";
        }


        public async Task<string> UpdateProgressReportAsync(string maChiTietCongViec, UpdateChiTietCongViecRequest request)
        {
            if (request == null || string.IsNullOrEmpty(maChiTietCongViec))
            {
                throw new ArgumentException("Dữ liệu báo cáo tiến độ không hợp lệ.");
            }

            if (request.TrangThai && request.PhanTramHoanThanh != 100)
            {
                throw new ArgumentException("Trạng thái 'Hoàn thành' yêu cầu phần trăm hoàn thành phải là 100%.");
            }
            if (!request.TrangThai && request.PhanTramHoanThanh == 100)
            {
                throw new ArgumentException("Trạng thái 'Đang tiến hành' không thể có phần trăm hoàn thành 100%.");
            }

            var chiTietCongViec = await _context.ChiTietCongViec
                .FirstOrDefaultAsync(ct => ct.MaChiTietCongViec == maChiTietCongViec);
            if (chiTietCongViec == null)
            {
                throw new KeyNotFoundException("Báo cáo tiến độ không tồn tại.");
            }

            var congViec = await _context.CongViec.FindAsync(chiTietCongViec.MaCongViec);
            if (congViec == null)
            {
                throw new KeyNotFoundException("Công việc liên quan không tồn tại.");
            }

            chiTietCongViec.TrangThai = request.TrangThai;
            chiTietCongViec.TienDo = request.TienDo;
            chiTietCongViec.PhanTramHoanThanh = request.PhanTramHoanThanh;
            chiTietCongViec.DuongDanFile = request.DuongDanFile;
            chiTietCongViec.GiaiDoan = request.GiaiDoan;

            _context.ChiTietCongViec.Update(chiTietCongViec);
            await _context.SaveChangesAsync();

            return "Báo cáo tiến độ được cập nhật thành công.";
        }

        public async Task<string> DeleteProgressReportAsync(string maChiTietCongViec)
        {
            if (string.IsNullOrEmpty(maChiTietCongViec))
            {
                throw new ArgumentException("Mã báo cáo tiến độ không hợp lệ.");
            }

            var chiTietCongViec = await _context.ChiTietCongViec.FindAsync(maChiTietCongViec);
            if (chiTietCongViec == null)
            {
                throw new KeyNotFoundException("Báo cáo tiến độ không tồn tại.");
            }

            _context.ChiTietCongViec.Remove(chiTietCongViec);
            await _context.SaveChangesAsync();

            return "Báo cáo tiến độ được xóa thành công.";
        }

        public async Task<List<ChiTietCongViecDto>> GetProgressReportsByTaskIdAsync(string maCongViec)
        {
            if (string.IsNullOrEmpty(maCongViec))
            {
                throw new ArgumentException("Mã công việc không hợp lệ.");
            }

            var hasProgressReports = await _context.ChiTietCongViec.AnyAsync(ct => ct.MaCongViec == maCongViec);
            if (!hasProgressReports)
            {
                return new List<ChiTietCongViecDto>();
            }

            var task = await _context.CongViec.FindAsync(maCongViec);
            if (task == null)
            {
                throw new KeyNotFoundException("Công việc không tồn tại.");
            }

            var progressReports = await _context.ChiTietCongViec
                .Where(ct => ct.MaCongViec == maCongViec)
                .ToListAsync();

            return progressReports.Select(ct => new ChiTietCongViecDto
            {
                MaChiTietCongViec = ct.MaChiTietCongViec,
                TrangThai = ct.TrangThai,
                TienDo = ct.TienDo ?? string.Empty,
                PhanTramHoanThanh = ct.PhanTramHoanThanh,
                DuongDanFile = ct.DuongDanFile ?? string.Empty,
                GiaiDoan = ct.GiaiDoan ?? string.Empty
            }).ToList();
        }

        public async Task<ChiTietCongViecDto> GetProgressReportByIdAsync(string maChiTietCongViec)
        {
            if (string.IsNullOrEmpty(maChiTietCongViec))
            {
                throw new ArgumentException("Mã báo cáo tiến độ không hợp lệ.");
            }

            var chiTietCongViec = await _context.ChiTietCongViec
                .FirstOrDefaultAsync(ct => ct.MaChiTietCongViec == maChiTietCongViec);
            if (chiTietCongViec == null)
            {
                throw new KeyNotFoundException("Báo cáo tiến độ không tồn tại.");
            }

            return new ChiTietCongViecDto
            {
                MaChiTietCongViec = chiTietCongViec.MaChiTietCongViec,
                TrangThai = chiTietCongViec.TrangThai,
                TienDo = chiTietCongViec.TienDo ?? string.Empty,
                PhanTramHoanThanh = chiTietCongViec.PhanTramHoanThanh,
                DuongDanFile = chiTietCongViec.DuongDanFile ?? string.Empty,
                GiaiDoan = chiTietCongViec.GiaiDoan ?? string.Empty
            };
        }

        public async Task<string> UpdateTaskAsync(string maCongViec, UpdateCongViecRequest request)
        {
            if (request == null || string.IsNullOrEmpty(maCongViec))
            {
                throw new ArgumentException("Dữ liệu công việc không hợp lệ.");
            }

            var task = await _context.CongViec.FindAsync(maCongViec);
            if (task == null)
            {
                throw new KeyNotFoundException("Công việc không tồn tại.");
            }

            var formats = new[] { "yyyy-MM-dd", "dd-MM-yyyy" };
            if (!DateOnly.TryParseExact(request.NgayGiao, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out DateOnly ngayGiao))
            {
                throw new ArgumentException($"Định dạng ngày giao không hợp lệ: '{request.NgayGiao}'. Sử dụng yyyy-MM-dd hoặc dd-MM-yyyy.");
            }

            if (!string.IsNullOrEmpty(request.MaBoMon) && !await _context.BoMon.AnyAsync(bm => bm.MaBoMon == request.MaBoMon))
            {
                throw new ArgumentException("Bộ môn không tồn tại.");
            }

            task.TieuDe = request.TieuDe;
            task.MoTa = request.MoTa;
            task.NgayGiao = ngayGiao;
            task.MaBoMon = request.MaBoMon;

            _context.CongViec.Update(task);
            await _context.SaveChangesAsync();

            return "Cập nhật công việc thành công.";
        }

        public async Task<string> DeleteTaskAsync(string maCongViec)
        {
            if (string.IsNullOrEmpty(maCongViec))
            {
                throw new ArgumentException("Mã công việc không hợp lệ.");
            }

            var task = await _context.CongViec.FindAsync(maCongViec);
            if (task == null)
            {
                throw new KeyNotFoundException("Công việc không tồn tại.");
            }

            try
            {
                _context.CongViec.Remove(task);
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                // Log chi tiết lỗi
                throw new Exception($"Lỗi khi xóa công việc: {ex.Message}. Inner Exception: {ex.InnerException?.Message}", ex);
            }

            return "Xóa công việc thành công.";
        }

        public async Task<List<CongViecDto>> GetTasksByBoMonAsync(string maBoMon)
        {
            if (string.IsNullOrEmpty(maBoMon))
            {
                throw new ArgumentException("Mã bộ môn không hợp lệ.");
            }

            var tasks = await _context.CongViec
                .Include(cv => cv.NguoiGiaoND)
                .Include(cv => cv.CongViecNguoiDungs)
                .ThenInclude(c => c.NguoiDung)
                .Where(cv => cv.MaBoMon == maBoMon)
                .ToListAsync();

            return tasks.Select(cv => MapToCongViecDto(cv)).ToList();
        }

        private CongViecDto MapToCongViecDto(CongViec cv)
        {
            return new CongViecDto
            {
                MaCongViec = cv.MaCongViec,
                TieuDe = cv.TieuDe,
                MoTa = cv.MoTa,
                NgayGiao = cv.NgayGiao.ToString("yyyy-MM-dd"),
                NguoiGiao = cv.NguoiGiao,
                MaBoMon = cv.MaBoMon,
                NguoiGiaoND = cv.NguoiGiaoND != null ? new NguoiDungSimpleDto
                {
                    MaNguoiDung = cv.NguoiGiaoND.MaNguoiDung,
                    HoTen = cv.NguoiGiaoND.HoTen
                } : null,
                NguoiThucHienND = cv.CongViecNguoiDungs.Select(c => new CongViecNguoiDungDto
                {
                    MaNguoiDung = c.NguoiDung.MaNguoiDung,
                    HoTen = c.NguoiDung.HoTen,
                    NgayHetHan = c.NgayHetHan?.ToString("yyyy-MM-dd")
                }).ToList(),
                ChiTietCongViec = cv.ChiTietCongViecs?.Select(ct => new ChiTietCongViecDto
                {
                    MaChiTietCongViec = ct.MaChiTietCongViec,
                    TrangThai = ct.TrangThai,
                    TienDo = ct.TienDo ?? string.Empty,
                    PhanTramHoanThanh = ct.PhanTramHoanThanh,
                    DuongDanFile = ct.DuongDanFile ?? string.Empty,
                    GiaiDoan = ct.GiaiDoan ?? string.Empty
                }).ToList() ?? new List<ChiTietCongViecDto>()
            };
        }

        public async Task<ThongKeTongQuanDto> GetThongKeTongQuanAsync()
        {
            var totalTasks = await _context.CongViec.CountAsync();
            var completedTasks = await _context.ChiTietCongViec
                .Where(ct => ct.TrangThai == true)
                .Select(ct => ct.MaCongViec)
                .Distinct()
                .CountAsync();
            var inProgressTasks = await _context.ChiTietCongViec
                .Where(ct => ct.TrangThai == false)
                .Select(ct => ct.MaCongViec)
                .Distinct()
                .CountAsync();

            return new ThongKeTongQuanDto
            {
                TotalTasks = totalTasks,
                CompletedTasks = completedTasks,
                InProgressTasks = inProgressTasks
            };
        }

        public async Task<List<ThongKeNguoiThucHienDto>> GetThongKeTheoNguoiThucHienAsync()
        {
            var result = await _context.CongViecNguoiDung
                .Include(cnd => cnd.NguoiDung)
                .GroupBy(cnd => new { cnd.MaNguoiDung, cnd.NguoiDung.HoTen })
                .Select(g => new ThongKeNguoiThucHienDto
                {
                    MaNguoiThucHien = g.Key.MaNguoiDung,
                    TenNguoiThucHien = g.Key.HoTen,
                    SoCongViec = g.Count()
                })
                .ToListAsync();

            return result;
        }

        public async Task<List<ThongKeCongViecDto>> GetThongKeDanhSachAsync(string quarter, string month, string year, string nguoiThucHien, string loaiCongViec)
        {
            var query = _context.CongViec
                .Include(cv => cv.CongViecNguoiDungs)
                .ThenInclude(cnd => cnd.NguoiDung)
                .Include(cv => cv.ChiTietCongViecs)
                .AsQueryable();

            if (!string.IsNullOrEmpty(quarter))
            {
                var quarterMonths = quarter switch
                {
                    "1" => new[] { 1, 2, 3 },
                    "2" => new[] { 4, 5, 6 },
                    "3" => new[] { 7, 8, 9 },
                    "4" => new[] { 10, 11, 12 },
                    _ => Array.Empty<int>()
                };
                query = query.Where(cv => quarterMonths.Contains(cv.NgayGiao.Month));
            }

            if (!string.IsNullOrEmpty(month) && int.TryParse(month, out int monthValue))
            {
                query = query.Where(cv => cv.NgayGiao.Month == monthValue);
            }

            if (!string.IsNullOrEmpty(year) && int.TryParse(year, out int yearValue))
            {
                query = query.Where(cv => cv.NgayGiao.Year == yearValue);
            }

            if (!string.IsNullOrEmpty(nguoiThucHien))
            {
                query = query.Where(cv => cv.CongViecNguoiDungs.Any(cnd => cnd.MaNguoiDung == nguoiThucHien));
            }

            if (!string.IsNullOrEmpty(loaiCongViec))
            {
                query = query.Where(cv => cv.MoTa.Contains(loaiCongViec)); // Giả sử LoaiCongViec nằm trong MoTa
            }

            var tasks = await query.ToListAsync();

            return tasks.Select(cv => new ThongKeCongViecDto
            {
                MaCongViec = cv.MaCongViec,
                TieuDe = cv.TieuDe,
                NguoiThucHien = cv.CongViecNguoiDungs.FirstOrDefault()?.MaNguoiDung ?? "",
                TenNguoiThucHien = cv.CongViecNguoiDungs.FirstOrDefault()?.NguoiDung.HoTen ?? "",
                TrangThai = cv.ChiTietCongViecs.OrderByDescending(ct => ct.MaChiTietCongViec).FirstOrDefault()?.TrangThai
            }).ToList();
        }
        public async Task<byte[]> ExportThongKeToExcelAsync(string quarter, string month, string year, string nguoiThucHien, string loaiCongViec)
        {
            // Lấy dữ liệu thống kê
            var tasks = await GetThongKeDanhSachAsync(quarter, month, year, nguoiThucHien, loaiCongViec);

            // Thiết lập license cho EPPlus (non-commercial)
            ExcelPackage.LicenseContext = OfficeOpenXml.LicenseContext.NonCommercial;

            using (var package = new ExcelPackage())
            {
                var worksheet = package.Workbook.Worksheets.Add("ThongKeCongViec");

                // Thêm tiêu đề cột
                worksheet.Cells[1, 1].Value = "Mã Công Việc";
                worksheet.Cells[1, 2].Value = "Tiêu Đề";
                worksheet.Cells[1, 3].Value = "Người Thực Hiện";
                worksheet.Cells[1, 4].Value = "Trạng Thái";

                // Định dạng tiêu đề
                using (var range = worksheet.Cells[1, 1, 1, 4])
                {
                    range.Style.Font.Bold = true;
                    range.Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
                    range.Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.LightGray);
                }

                // Thêm dữ liệu
                for (int i = 0; i < tasks.Count; i++)
                {
                    worksheet.Cells[i + 2, 1].Value = tasks[i].MaCongViec;
                    worksheet.Cells[i + 2, 2].Value = tasks[i].TieuDe;
                    worksheet.Cells[i + 2, 3].Value = $"{tasks[i].TenNguoiThucHien} ({tasks[i].NguoiThucHien})";
                    worksheet.Cells[i + 2, 4].Value = tasks[i].TrangThai.HasValue
                        ? (tasks[i].TrangThai.Value ? "Hoàn Thành" : "Đang Tiến Hành")
                        : "Chưa Báo Cáo";
                }

                // Tự động điều chỉnh kích thước cột
                worksheet.Cells.AutoFitColumns();

                // Trả về file Excel dưới dạng byte array
                return package.GetAsByteArray();
            }
        }

        public async Task<List<CongViecDto>> GetCongViecByNguoiDungAsync(string maNguoiDung)
        {
            if (string.IsNullOrEmpty(maNguoiDung))
            {
                throw new ArgumentException("Mã người dùng không hợp lệ.");
            }

            var tasks = await _context.CongViec
                .Include(cv => cv.CongViecNguoiDungs)
                .ThenInclude(cnd => cnd.NguoiDung)
                .Include(cv => cv.NguoiGiaoND)
                .Include(cv => cv.ChiTietCongViecs)
                .Where(cv => cv.CongViecNguoiDungs.Any(cnd => cnd.MaNguoiDung == maNguoiDung))
                .ToListAsync();

            return tasks.Select(cv => MapToCongViecDto(cv)).ToList();
        }
    } 
}