using Microsoft.EntityFrameworkCore;
using System.Linq;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services.ThuService
{
    public class ThuService : IThuService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;

        public ThuService(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }
        public async Task GuiThuAsync(ThuRequestDto request)
        {
            // Tạo bản ghi thư
            var thu = new Thu
            {
                MaThu = Guid.NewGuid().ToString(),
                NgayGui = DateTime.Now,
                GioGui = DateTime.Now.TimeOfDay,
                TieuDe = request.TieuDe,
                NoiDung = request.NoiDung,
                MaNguoiGui = request.MaNguoiGui,
                TrangThai = "DaGui"
            };

            _context.Thu.Add(thu);

            // Thêm người nhận vào ChiTietThu
            foreach (var nguoiNhan in request.DanhSachNguoiNhan)
            {
                // Kiểm tra nếu ChiTietThu đã có bản ghi với MaThu và MaNguoiNhan chưa
                var existingChiTietThu = await _context.ChiTietThu
                    .FirstOrDefaultAsync(ct => ct.MaThu == thu.MaThu && ct.MaNguoiNhan == nguoiNhan);

                if (existingChiTietThu == null)
                {
                    _context.ChiTietThu.Add(new ChiTietThu
                    {
                        MaThu = thu.MaThu,
                        MaNguoiNhan = nguoiNhan,
                        TrangThaiXoa = false,
                        TrangThaiDoc = false
                    });
                }
            }

            // Xử lý tệp đính kèm
            if (request.TapTinDinhKem != null && request.TapTinDinhKem.Any())
            {
                var uploadPath = Path.Combine(_env.WebRootPath, "uploads");

                if (!Directory.Exists(uploadPath))
                    Directory.CreateDirectory(uploadPath);

                foreach (var file in request.TapTinDinhKem)
                {
                    var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                    var filePath = Path.Combine(uploadPath, fileName);

                    using (var stream = new FileStream(filePath, FileMode.Create))
                    {
                        await file.CopyToAsync(stream);
                    }

                    _context.TapTinDinhKem.Add(new TapTinDinhKem
                    {
                        MaThu = thu.MaThu,
                        TenTapTin = file.FileName,
                        DuongDan = "/uploads/" + fileName
                    });
                }
            }

            await _context.SaveChangesAsync();
        }



        // Trong ThuService.cs

        public async Task<IEnumerable<object>> LayThuDaGuiAsync(string maNguoiDung)
        {
            var thuDaGui = await _context.Thu
                .Where(t => t.MaNguoiGui == maNguoiDung
                         && t.TrangThai == "DaGui") // Chỉ lấy thư đã gửi
                .OrderByDescending(t => t.NgayGui)
                .ThenByDescending(t => t.GioGui)
                .Select(t => new
                {
                    t.MaThu,
                    t.TieuDe,
                    t.NgayGui,
                    t.GioGui,
                    t.NoiDung,
                    DanhSachNguoiNhan = t.ChiTietThu.Select(ct => new
                    {
                        ct.MaNguoiNhan,
                        NguoiNhan = new
                        {
                            ct.NguoiNhan.MaNguoiDung,
                            ct.NguoiNhan.HoTen,
                            ct.NguoiNhan.Email,
                            ct.NguoiNhan.SoDienThoai,
                            ct.NguoiNhan.VaiTro,
                        }
                    }),
                    TapTinDinhKem = t.TapTinDinhKem.Select(tt => new
                    {
                        tt.TenTapTin,
                        tt.DuongDan
                    })
                })
                .ToListAsync();

            return thuDaGui;
        }




        public async Task<IEnumerable<object>> LayThuDaNhanAsync(string maNguoiDung)
        {
            var thuDaNhan = await _context.ChiTietThu
                .Where(ct => ct.MaNguoiNhan == maNguoiDung && ct.TrangThaiXoa == false && ct.Thu.TrangThai != "ChuaGui" && ct.Thu.TrangThai != "DaXoa")
                .OrderByDescending(ct => ct.Thu.NgayGui)
                .ThenByDescending(ct => ct.Thu.GioGui)
                .Select(ct => new
                {
                    ct.MaThu,
                    ct.Thu.TieuDe,
                    ct.Thu.NgayGui,
                    ct.Thu.GioGui,
                    ct.Thu.NoiDung,
                    ct.TrangThaiDoc,
                    ct.Thu.TrangThai,
                    NguoiGui = new
                    {
                        ct.Thu.NguoiGui.MaNguoiDung,
                        ct.Thu.NguoiGui.HoTen,
                        ct.Thu.NguoiGui.Email,
                        ct.Thu.NguoiGui.SoDienThoai,
                        ct.Thu.NguoiGui.VaiTro,
                        // thêm các thông tin khác nếu cần
                    },
                    TapTinDinhKem = ct.Thu.TapTinDinhKem.Select(tt => new
                    {
                        tt.TenTapTin,
                        tt.DuongDan
                    })
                })
                .ToListAsync();

            return thuDaNhan;
        }



        public async Task<bool> XoaThuGuiAsync(string maThu, string maNguoiGui)
        {
            var thu = await _context.Thu.FirstOrDefaultAsync(t => t.MaThu == maThu && t.MaNguoiGui == maNguoiGui);
            if (thu == null)
                return false;

            thu.TrangThai = "DaXoa";
            thu.NgayXoa = DateTime.Today;
            thu.GioXoa = DateTime.Now.TimeOfDay;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> XoaThuNhanAsync(string maThu, string maNguoiNhan)
        {
            var chiTiet = await _context.ChiTietThu
                .FirstOrDefaultAsync(ct => ct.MaThu == maThu && ct.MaNguoiNhan == maNguoiNhan);
            if (chiTiet == null)
                return false;

            chiTiet.TrangThaiXoa = true;
            chiTiet.NgayXoa = DateTime.Today;
            chiTiet.GioXoa = DateTime.Now.TimeOfDay;
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task CapNhatTrangThaiDaDocAsync(string maThu, string maNguoiNhan)
        {
            var chiTiet = await _context.ChiTietThu
                .FirstOrDefaultAsync(ct => ct.MaThu == maThu && ct.MaNguoiNhan == maNguoiNhan);

            if (chiTiet != null && !chiTiet.TrangThaiDoc)
            {
                chiTiet.TrangThaiDoc = true;
                chiTiet.NgayXem = DateTime.UtcNow;
                await _context.SaveChangesAsync();
            }
        }

        public async Task<IEnumerable<object>> TimThuDaGuiTheoEmailAsync(string maNguoiGui, string emailNguoiNhan)
        {
            var thuDaGui = await _context.Thu
                .Where(t => t.MaNguoiGui == maNguoiGui &&
                    t.TrangThai != "DaXoa" &&
                    t.ChiTietThu.Any(ct => ct.NguoiNhan.Email == emailNguoiNhan))
                .OrderByDescending(t => t.NgayGui)
                .ThenByDescending(t => t.GioGui)
                .Select(t => new
                {
                    t.MaThu,
                    t.TieuDe,
                    t.NgayGui,
                    t.GioGui,
                    t.NoiDung,
                    DanhSachNguoiNhan = t.ChiTietThu.Select(ct => new
                    {
                        ct.MaNguoiNhan,
                        NguoiNhan = new
                        {
                            ct.NguoiNhan.MaNguoiDung,
                            ct.NguoiNhan.HoTen,
                            ct.NguoiNhan.Email,
                        }
                    }),
                    TapTinDinhKem = t.TapTinDinhKem.Select(tt => new
                    {
                        tt.TenTapTin,
                        tt.DuongDan
                    })
                })
                .ToListAsync();

            return thuDaGui;
        }




        public async Task<IEnumerable<object>> TimThuDaNhanTheoEmailAsync(string maNguoiNhan, string emailNguoiGui)
        {
            var thuDaNhan = await _context.ChiTietThu
                .Where(ct => ct.MaNguoiNhan == maNguoiNhan &&
                             ct.Thu.NguoiGui.Email == emailNguoiGui &&
                             ct.TrangThaiXoa == false)
                .OrderByDescending(ct => ct.Thu.NgayGui)
                .ThenByDescending(ct => ct.Thu.GioGui)
                .Select(ct => new
                {
                    ct.MaThu,
                    ct.Thu.TieuDe,
                    ct.Thu.NgayGui,
                    ct.Thu.GioGui,
                    ct.Thu.NoiDung,
                    ct.TrangThaiDoc,
                    NguoiGui = new
                    {
                        ct.Thu.NguoiGui.MaNguoiDung,
                        ct.Thu.NguoiGui.HoTen,
                        ct.Thu.NguoiGui.Email,
                    },
                    TapTinDinhKem = ct.Thu.TapTinDinhKem.Select(tt => new
                    {
                        tt.TenTapTin,
                        tt.DuongDan
                    })
                })
                .ToListAsync();

            return thuDaNhan;
        }

        public async Task<List<ThuDaXoaDto>> LayTatCaThuDaXoa(string maNguoiDung)
        {
            // Thư đã gửi và bị xóa
            var thuGuiDaXoa = await _context.Thu
                .Where(t => t.MaNguoiGui == maNguoiDung && t.TrangThai == "DaXoa")
                .Include(t => t.ChiTietThu)
                .Include(t => t.TapTinDinhKem)
                .Select(t => new ThuDaXoaDto
                {
                    MaThu = t.MaThu,
                    TieuDe = t.TieuDe,
                    NoiDung = t.NoiDung,
                    NgayGui = t.NgayGui,
                    GioGui = t.GioGui,
                    Loai = "Đã gửi",
                    NgayXoa = t.NgayXoa,
                    GioXoa = t.GioXoa,
                    ChiTietThu = t.ChiTietThu.Select(ct => new ChiTietThuDto
                    {
                        MaNguoiNhan = ct.MaNguoiNhan,
                        TrangThaiDoc = ct.TrangThaiDoc,
                        TrangThaiXoa = ct.TrangThaiXoa,
                        NgayXem = ct.NgayXem,
                        NgayXoa = ct.NgayXoa,
                        GioXoa = ct.GioXoa
                    }).ToList(),
                    TapTinDinhKem = t.TapTinDinhKem.Select(f => new TapTinDinhKemDto
                    {
                        MaTapTin = f.MaTapTin,
                        TenTapTin = f.TenTapTin,
                        DuongDan = f.DuongDan
                    }).ToList()
                })
                .ToListAsync();

            // Thư đã nhận và bị xóa
            var thuNhanDaXoa = await _context.ChiTietThu
                .Include(ct => ct.Thu)
                    .ThenInclude(t => t.TapTinDinhKem)
                .Where(ct => ct.MaNguoiNhan == maNguoiDung && ct.TrangThaiXoa == true)
                .Select(ct => new ThuDaXoaDto
                {
                    MaThu = ct.MaThu,
                    TieuDe = ct.Thu.TieuDe,
                    NoiDung = ct.Thu.NoiDung,
                    NgayGui = ct.Thu.NgayGui,
                    GioGui = ct.Thu.GioGui,
                    Loai = "Đã nhận",
                    NgayXoa = ct.NgayXoa,
                    GioXoa = ct.GioXoa,
                    ChiTietThu = new List<ChiTietThuDto>
                    {
                new ChiTietThuDto
                {
                    MaNguoiNhan = ct.MaNguoiNhan,
                    TrangThaiDoc = ct.TrangThaiDoc,
                    TrangThaiXoa = ct.TrangThaiXoa,
                    NgayXem = ct.NgayXem,
                    NgayXoa = ct.NgayXoa,
                    GioXoa = ct.GioXoa
                }
                    },
                    TapTinDinhKem = ct.Thu.TapTinDinhKem.Select(f => new TapTinDinhKemDto
                    {
                        MaTapTin = f.MaTapTin,
                        TenTapTin = f.TenTapTin,
                        DuongDan = f.DuongDan
                    }).ToList()
                })
                .ToListAsync();

            // Gộp và sắp xếp kết quả
            var ketQua = thuGuiDaXoa
                .Concat(thuNhanDaXoa)
                .OrderByDescending(t => t.NgayXoa)
                .ThenByDescending(t => t.GioXoa)
                .ToList();

            return ketQua;
        }


        public async Task<bool> XoaThuHoanToanAsync(string maThu)
        {
            // Lấy thư
            var thu = await _context.Thu
                .Include(t => t.ChiTietThu)
                .Include(t => t.TapTinDinhKem)
                .FirstOrDefaultAsync(t => t.MaThu == maThu);

            if (thu == null)
                return false;

            // Xóa tất cả chi tiết thư
            _context.ChiTietThu.RemoveRange(thu.ChiTietThu);

            // Xóa tất cả tệp đính kèm
            _context.TapTinDinhKem.RemoveRange(thu.TapTinDinhKem);

            // Xóa thư chính
            _context.Thu.Remove(thu);

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task ThuNhapAsync(ThuRequestDto request)
        {
            // Tạo bản ghi thư
            var thu = new Thu
            {
                MaThu = Guid.NewGuid().ToString(),
                NgayGui = DateTime.Now,
                GioGui = DateTime.Now.TimeOfDay,
                TieuDe = request.TieuDe,
                NoiDung = request.NoiDung,
                MaNguoiGui = request.MaNguoiGui,
                TrangThai = "ChuaGui"
            };

            _context.Thu.Add(thu);

            // Thêm người nhận vào ChiTietThu
            foreach (var nguoiNhan in request.DanhSachNguoiNhan)
            {
                // Kiểm tra nếu ChiTietThu đã có bản ghi với MaThu và MaNguoiNhan chưa
                var existingChiTietThu = await _context.ChiTietThu
                    .FirstOrDefaultAsync(ct => ct.MaThu == thu.MaThu && ct.MaNguoiNhan == nguoiNhan);

                if (existingChiTietThu == null)
                {
                    _context.ChiTietThu.Add(new ChiTietThu
                    {
                        MaThu = thu.MaThu,
                        MaNguoiNhan = nguoiNhan,
                        TrangThaiXoa = false,
                        TrangThaiDoc = false
                    });
                }
            }

            // Xử lý tệp đính kèm
            if (request.TapTinDinhKem != null && request.TapTinDinhKem.Any())
            {
                var uploadPath = Path.Combine(_env.WebRootPath, "uploads");

                if (!Directory.Exists(uploadPath))
                    Directory.CreateDirectory(uploadPath);

                foreach (var file in request.TapTinDinhKem)
                {
                    var fileName = Guid.NewGuid() + Path.GetExtension(file.FileName);
                    var filePath = Path.Combine(uploadPath, fileName);

                    using (var stream = new FileStream(filePath, FileMode.Create))
                    {
                        await file.CopyToAsync(stream);
                    }

                    _context.TapTinDinhKem.Add(new TapTinDinhKem
                    {
                        MaThu = thu.MaThu,
                        TenTapTin = file.FileName,
                        DuongDan = "/uploads/" + fileName
                    });
                }
            }

            await _context.SaveChangesAsync();
        }

        public async Task<IEnumerable<Thu>> LayTatCaThuChuaGuiTheoNguoiGuiAsync(string maNguoiGui)
        {
            return await _context.Thu
                .Where(t => t.TrangThai == "ChuaGui" && t.MaNguoiGui == maNguoiGui)
                .Include(t => t.ChiTietThu)
                .Include(t => t.TapTinDinhKem)
                .OrderByDescending(t => t.NgayGui)
                .ThenByDescending(t => t.GioGui)
                .ToListAsync();
        }
    }
}
