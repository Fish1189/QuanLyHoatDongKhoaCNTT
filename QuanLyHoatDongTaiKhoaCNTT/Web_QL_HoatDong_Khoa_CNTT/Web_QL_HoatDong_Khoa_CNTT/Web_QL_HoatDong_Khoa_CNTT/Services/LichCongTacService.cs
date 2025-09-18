using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class LichCongTacService
    {
        private readonly ApplicationDbContext _context;

        public LichCongTacService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<string> TaoLichAsync(TaoLichCongTacDTO model)
        {
            // Lấy mã lịch công tác lớn nhất hiện tại trong bảng
            var maMax = await _context.LichCongTac
                .OrderByDescending(l => l.MaLichCongTac)
                .Select(l => l.MaLichCongTac)
                .FirstOrDefaultAsync();

            // Tạo mã mới
            int nextNumber = 1;
            if (!string.IsNullOrEmpty(maMax) && maMax.Length >= 6)
            {
                string numberPart = maMax.Substring(3);
                if (int.TryParse(numberPart, out int parsedNumber))
                {
                    nextNumber = parsedNumber + 1;
                }
            }

            string newMaLich = "LCT" + nextNumber.ToString("D3");

            // Xử lý tài liệu nếu có
            string? filePath = null;
            if (model.TaiLieu != null && model.TaiLieu.Length > 0)
            {
                string uploads = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/tailieulichcongtac");
                Directory.CreateDirectory(uploads);
                string fileName = $"{newMaLich}_{model.TaiLieu.FileName}";
                string path = Path.Combine(uploads, fileName);

                using (var stream = new FileStream(path, FileMode.Create))
                {
                    await model.TaiLieu.CopyToAsync(stream);
                }

                filePath = "/tailieulichcongtac/" + fileName;
            }

            // Tạo đối tượng lịch công tác mới
            var lich = new LichCongTac
            {
                MaLichCongTac = newMaLich,
                TieuDe = model.TieuDe,
                NoiDung = model.NoiDung,
                ThoiGian = model.ThoiGian,
                DiaDiem = model.DiaDiem,
                MaNguoiGiao = model.MaNguoiGiao,
                TaiLieu = filePath 
            };

            _context.LichCongTac.Add(lich);
            await _context.SaveChangesAsync();

            return lich.MaLichCongTac;
        }

        public async Task<(bool IsSuccess, string Message)> ThemNguoiThamGiaAsync(ThemNguoiThamGiaDTO model)
        {
            if (string.IsNullOrEmpty(model.MaLichCongTac) || string.IsNullOrEmpty(model.MaNguoiDung))
                return (false, "Dữ liệu không hợp lệ.");

            bool daTonTai = await _context.ChiTietLichCongTac
                .AnyAsync(ct => ct.MaLichCongTac == model.MaLichCongTac && ct.MaNguoiDung == model.MaNguoiDung);

            if (daTonTai)
                return (false, "Người dùng đã được thêm trước đó.");
            var chiTiet = new ChiTietLichCongTac
            {
                MaLichCongTac = model.MaLichCongTac,
                MaNguoiDung = model.MaNguoiDung,
                TrangThai = model.TrangThai
            };

            _context.ChiTietLichCongTac.Add(chiTiet);
            await _context.SaveChangesAsync();

            return (true, "Thêm người dùng thành công.");
        }
        public async Task<List<NguoiThamGiaDTO>> GetDanhSachNguoiThamGiaAsync(string maLich)
        {
            var danhSach = await (
                from ct in _context.ChiTietLichCongTac
                join nd in _context.NguoiDung on ct.MaNguoiDung equals nd.MaNguoiDung
                where ct.MaLichCongTac == maLich
                select new NguoiThamGiaDTO
                {
                    MaNguoiDung = nd.MaNguoiDung,
                    HoTen = nd.HoTen,
                }
            ).ToListAsync();

            return danhSach;
        }
        public bool XoaNguoiThamGia(string maLichCongTac, string maNguoiDung)
        {
            var chiTiet = _context.ChiTietLichCongTac
                .FirstOrDefault(ct => ct.MaLichCongTac == maLichCongTac && ct.MaNguoiDung == maNguoiDung);

            if (chiTiet == null)
                return false;

            _context.ChiTietLichCongTac.Remove(chiTiet);
            _context.SaveChanges();

            return true;
        }
        public async Task<List<LichCongTacViewDTO>> LayLichTheoNguoiDungAsync(string maNguoiDung)
        {
            return await _context.ChiTietLichCongTac
                .Where(ct => ct.MaNguoiDung == maNguoiDung)
                .Include(ct => ct.LichCongTac)
                    .ThenInclude(l => l.NguoiGiao) 
                .OrderBy(ct => ct.LichCongTac.ThoiGian)
                .Select(ct => new LichCongTacViewDTO
                {
                    MaLichCongTac = ct.LichCongTac.MaLichCongTac,
                    TieuDe = ct.LichCongTac.TieuDe,
                    NoiDung = ct.LichCongTac.NoiDung,
                    ThoiGian = ct.LichCongTac.ThoiGian,
                    DiaDiem = ct.LichCongTac.DiaDiem,
                    MaNguoiGiao = ct.LichCongTac.MaNguoiGiao,
                    TenNguoiGiao = ct.LichCongTac.NguoiGiao.HoTen,
                    TrangThai = ct.TrangThai,
                    TaiLieu = ct.LichCongTac.TaiLieu,
                    DanhSachTenNguoiThamGia = _context.ChiTietLichCongTac
                        .Where(c => c.MaLichCongTac == ct.LichCongTac.MaLichCongTac)
                        .Select(c => c.NguoiDung.HoTen)
                        .ToList()
                })
                .ToListAsync();
        }
        public async Task<List<LichCongTacViewDTO>> LayLichTatCaLichNguoiDung()
        {
            return await _context.ChiTietLichCongTac
                .Include(ct => ct.LichCongTac)
                    .ThenInclude(l => l.NguoiGiao)
                    .OrderBy(ct => ct.LichCongTac.ThoiGian)
                .Select(ct => new LichCongTacViewDTO
                {
                    MaLichCongTac = ct.LichCongTac.MaLichCongTac,
                    TieuDe = ct.LichCongTac.TieuDe,
                    NoiDung = ct.LichCongTac.NoiDung,
                    ThoiGian = ct.LichCongTac.ThoiGian,
                    DiaDiem = ct.LichCongTac.DiaDiem,
                    MaNguoiGiao = ct.LichCongTac.MaNguoiGiao,
                    TenNguoiGiao = ct.LichCongTac.NguoiGiao.HoTen,
                    TrangThai = ct.TrangThai,
                    TaiLieu = ct.LichCongTac.TaiLieu,
                    DanhSachTenNguoiThamGia = _context.ChiTietLichCongTac
                        .Where(c => c.MaLichCongTac == ct.LichCongTac.MaLichCongTac)
                        .Select(c => c.NguoiDung.HoTen)
                        .ToList()
                })
                .ToListAsync();
        }

        public async Task<bool> DanhDauDaDocAsync(string maLichCongTac, string maNguoiDung)
        {
            var chiTiet = await _context.ChiTietLichCongTac
                .FirstOrDefaultAsync(x => x.MaLichCongTac == maLichCongTac && x.MaNguoiDung == maNguoiDung);

            if (chiTiet == null)
                return false;

            if (!chiTiet.TrangThai)
            {
                chiTiet.TrangThai = true;
                _context.ChiTietLichCongTac.Update(chiTiet);
                await _context.SaveChangesAsync();
            }

            return true;
        }

        public async Task<List<LichCongTacDTO>> LayTatCaLichCongTacAsync()
        {
            var danhSach = await _context.LichCongTac
                .Include(l => l.NguoiGiao)
                .OrderByDescending(l => l.MaLichCongTac)
                .Select(l => new LichCongTacDTO
                {
                    MaLichCongTac = l.MaLichCongTac,
                    TieuDe = l.TieuDe,
                    NoiDung = l.NoiDung,
                    ThoiGian = l.ThoiGian,
                    MaNguoiGiao = l.MaNguoiGiao,
                    DiaDiem = l.DiaDiem,
                    TaiLieu = l.TaiLieu,
                    HoTenNguoiGiao = l.NguoiGiao.HoTen
                })
                .ToListAsync();

            return danhSach;
        }
        public async Task<bool> XoaLichCongTacAsync(string maLich)
        {
            var lich = await _context.LichCongTac.FindAsync(maLich);
            if (lich == null)
            {
                return false; 
            }

            var daPhanNguoiDung = await _context.ChiTietLichCongTac
                .AnyAsync(ct => ct.MaLichCongTac == maLich);

            if (daPhanNguoiDung)
            {
                throw new InvalidOperationException("Không thể xoá. Lịch đã được phân cho người dùng.");
            }

            _context.LichCongTac.Remove(lich);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
