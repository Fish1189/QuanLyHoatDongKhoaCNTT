using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Microsoft.EntityFrameworkCore;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class DeXuatHoSoService
    {

        private readonly ApplicationDbContext _context;
        private readonly IWebHostEnvironment _env;

        public DeXuatHoSoService(ApplicationDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // 1. Lọc theo mã người gửi
        public async Task<List<DeXuatHoSo>> LayTheoNguoiGui_HS(string maNguoiGui)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.NguoiGui == maNguoiGui)
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        public async Task<List<DeXuatHoSo>> LayDaDuyetTheoNguoiGui_HS(string maNguoiGui)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.NguoiGui == maNguoiGui && d.ChiTietDeXuatHoSo.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.DaDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        public async Task<List<DeXuatHoSo>> LayTuChoiTheoNguoiGui_HS(string maNguoiGui)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.NguoiGui == maNguoiGui && d.ChiTietDeXuatHoSo.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.TuChoi))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        public async Task<List<DeXuatHoSo>> LayChuaDuyetTheoNguoiGui_HS(string maNguoiGui)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.NguoiGui == maNguoiGui && d.ChiTietDeXuatHoSo.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.ChoDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }


        // 2. Lọc theo cấp
        public async Task<List<DeXuatHoSo>> LayTheoCap_HS(string cap)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.Cap == cap)
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        // 3. Đã duyệt
        public async Task<List<DeXuatHoSo>> LayDaDuyet_HS(string cap)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.Cap == cap && d.ChiTietDeXuatHoSo.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.DaDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        // 4. Từ chối
        public async Task<List<DeXuatHoSo>> LayTuChoi_HS(string cap)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.Cap == cap && d.ChiTietDeXuatHoSo.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.TuChoi))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        // 5. Chưa duyệt
        public async Task<List<DeXuatHoSo>> LayChuaDuyet_HS(string cap)
        {
            return await _context.DeXuatHoSo
                .Include(d => d.ChiTietDeXuatHoSo)
                .Include(d => d.HoSoDinhKems)
                .Where(d => d.Cap == cap && d.ChiTietDeXuatHoSo.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.ChoDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        public async Task<bool> TaoDeXuatHoSoAsync(TaoDeXuatHoSoDto request)
        {
            // Tạo mã đề xuất và mã chi tiết
            string maDeXuat = Guid.NewGuid().ToString("N").Substring(0, 20);
            string maChiTiet = Guid.NewGuid().ToString("N").Substring(0, 20);

            var now = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time"));

            // Tạo đề xuất
            var deXuat = new DeXuatHoSo
            {
                MaDeXuatHoSo = maDeXuat,
                TieuDe = request.TieuDe,
                NoiDung = request.NoiDung,
                Cap = request.Cap,
                NguoiGui = request.NguoiGui,
                NgayGui = now.Date,
                GioGui = now.TimeOfDay
            };

            _context.DeXuatHoSo.Add(deXuat);

            // Tạo chi tiết đề xuất mặc định trạng thái chưa duyệt
            var chiTiet = new ChiTietDeXuatHoSo
            {
                MaChiTiet = maChiTiet,
                MaDeXuatHoSo = maDeXuat,
                TrangThaiDuyet = TrangThaiDuyetEnum.ChoDuyet,
                LyDo = "Đề xuất đang chờ duyệt"
            };

            _context.ChiTietDeXuatHoSo.Add(chiTiet);

            // Xử lý tệp đính kèm nếu có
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

                    _context.HoSoDinhKem.Add(new HoSoDinhKem
                    {
                        MaDeXuatHoSo = maDeXuat,
                        TenTapTin = file.FileName,
                        DuongDan = "/uploads/" + fileName
                    });
                }
            }

            return await _context.SaveChangesAsync() > 0;
        }



        public async Task<bool> DuyetDeXuatHoSo(string maDeXuat, TrangThaiDuyetEnum trangThai, string lyDo)
        {
            // Không cho duyệt nếu là trạng thái "Chờ duyệt"
            if (trangThai == TrangThaiDuyetEnum.ChoDuyet)
                return false;

            var chiTiet = await _context.ChiTietDeXuatHoSo
                .FirstOrDefaultAsync(c => c.MaDeXuatHoSo == maDeXuat);

            if (chiTiet == null) return false;

            var now = TimeZoneInfo.ConvertTimeFromUtc(
                DateTime.UtcNow,
                TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time"));

            chiTiet.TrangThaiDuyet = trangThai;
            chiTiet.NgayDuyet = now.Date;
            chiTiet.GioDuyet = now.TimeOfDay;
            chiTiet.LyDo = lyDo;

            return await _context.SaveChangesAsync() > 0;
        }
    }
}
