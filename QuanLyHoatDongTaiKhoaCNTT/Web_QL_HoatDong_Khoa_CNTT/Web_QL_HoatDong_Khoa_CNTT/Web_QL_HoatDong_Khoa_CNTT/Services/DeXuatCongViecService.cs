using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Microsoft.EntityFrameworkCore;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class DeXuatCongViecService
    {
        private readonly ApplicationDbContext _context;

        public DeXuatCongViecService(ApplicationDbContext context)
        {
            _context = context;
        }

        // 1. Lọc theo mã người gửi
        public async Task<List<DeXuatCongViec>> LayTheoNguoiGui_CV(string maNguoiGui)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.NguoiGui == maNguoiGui)
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        public async Task<List<DeXuatCongViec>> LayDaDuyetTheoNguoiGui_CV(string maNguoiGui)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.NguoiGui == maNguoiGui &&
                            d.ChiTietDeXuatCongViec.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.DaDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        public async Task<List<DeXuatCongViec>> LayTuChoiTheoNguoiGui_CV(string maNguoiGui)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.NguoiGui == maNguoiGui &&
                            d.ChiTietDeXuatCongViec.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.TuChoi))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        public async Task<List<DeXuatCongViec>> LayChuaDuyetTheoNguoiGui_CV(string maNguoiGui)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.NguoiGui == maNguoiGui &&
                            d.ChiTietDeXuatCongViec.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.ChoDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }


        // 2. Lọc theo cấp
        public async Task<List<DeXuatCongViec>> LayTheoCap_CV(string cap)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.Cap == cap)
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }

        // 3. Đã duyệt
        public async Task<List<DeXuatCongViec>> LayDaDuyet_CV(string cap)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.Cap == cap &&
                            d.ChiTietDeXuatCongViec.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.DaDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }


        // 4. Từ chối
        public async Task<List<DeXuatCongViec>> LayTuChoi_CV(string cap)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.Cap == cap &&
                            d.ChiTietDeXuatCongViec.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.TuChoi))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }


        // 5. Chưa duyệt
        public async Task<List<DeXuatCongViec>> LayChuaDuyet_CV(string cap)
        {
            return await _context.DeXuatCongViec
                .Include(d => d.ChiTietDeXuatCongViec)
                .Include(d => d.NhomThucHien).ThenInclude(n => n.ChiTietNhomThucHien)
                .Where(d => d.Cap == cap &&
                            d.ChiTietDeXuatCongViec.Any(c => c.TrangThaiDuyet == TrangThaiDuyetEnum.ChoDuyet))
                .OrderByDescending(d => d.NgayGui)
                .ThenByDescending(d => d.GioGui)
                .ToListAsync();
        }



        public async Task<bool> TaoDeXuatCongViec(string tieuDe, string noiDung, string cap, string nguoiGui, string truongNhom, List<string> thanhVienNhom)
        {
            var now = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, TimeZoneInfo.FindSystemTimeZoneById("SE Asia Standard Time"));

            string maDeXuat = Guid.NewGuid().ToString("N").Substring(0, 20);
            string maNhom = Guid.NewGuid().ToString("N").Substring(0, 20);

            var deXuat = new DeXuatCongViec
            {
                MaDeXuatCongViec = maDeXuat,
                TieuDe = tieuDe,
                NoiDung = noiDung,
                Cap = cap,
                NguoiGui = nguoiGui,
                NgayGui = now.Date,
                GioGui = now.TimeOfDay
            };

            var chiTiet = new ChiTietDeXuatCongViec
            {
                MaChiTiet = Guid.NewGuid().ToString("N").Substring(0, 20),
                MaDeXuatCongViec = maDeXuat,
                TrangThaiDuyet = TrangThaiDuyetEnum.ChoDuyet,
                LyDo = "Đề xuất đang chờ duyệt"
            };

            var nhom = new NhomThucHien
            {
                MaNhom = maNhom,
                TruongNhom = truongNhom,
                MaDeXuatCongViec = maDeXuat,
                ChiTietNhomThucHien = thanhVienNhom.Select(tv => new ChiTietNhomThucHien
                {
                    MaChiTietNhom = Guid.NewGuid().ToString("N").Substring(0, 20),
                    MaNhom = maNhom,
                    ThanhVienNhom = tv
                }).ToList()
            };

            _context.DeXuatCongViec.Add(deXuat);
            _context.ChiTietDeXuatCongViec.Add(chiTiet);
            _context.NhomThucHien.Add(nhom);

            return await _context.SaveChangesAsync() > 0;
        }

        public async Task<bool> DuyetDeXuatCongViec(string maDeXuat, TrangThaiDuyetEnum trangThai, string lyDo)
        {
            // Chỉ cho phép cập nhật nếu là trạng thái hợp lệ (không phải Chờ duyệt)
            if (trangThai == TrangThaiDuyetEnum.ChoDuyet)
                return false;

            var chiTiet = await _context.ChiTietDeXuatCongViec
                .FirstOrDefaultAsync(c => c.MaDeXuatCongViec == maDeXuat);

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
