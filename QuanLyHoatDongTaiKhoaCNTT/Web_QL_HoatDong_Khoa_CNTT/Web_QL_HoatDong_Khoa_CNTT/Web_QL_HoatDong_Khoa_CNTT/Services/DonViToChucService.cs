using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class DonViToChucService
    {
        private readonly ApplicationDbContext _context;

        public DonViToChucService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<object> CreateDonViAsync(DonViToChucDTO donViDTO)
        {
            var lastDonVi = await _context.DonViToChuc
                .OrderByDescending(dv => dv.MaDonVi)
                .FirstOrDefaultAsync();

            string newMaDonVi = "DV" + (lastDonVi != null ? (int.Parse(lastDonVi.MaDonVi.Substring(2)) + 1).ToString("D3") : "001");

            var donvi = new DonViToChuc
            {
                MaDonVi = newMaDonVi,
                TenDonVi = donViDTO.TenDonVi,
            };

            _context.DonViToChuc.Add(donvi);
            await _context.SaveChangesAsync();

            return new
            {
                madonvi = donvi.MaDonVi,
                tendonvi = donvi.TenDonVi,
            };
        }

        public async Task<List<DonViToChuc>> GetDonVisAsync()
        {
            return await _context.DonViToChuc.ToListAsync();
        }

        public async Task<DonViToChucDTO> GetDonViByMaDonViAsync(string maDonVi)
        {

            // Tìm người dùng trong cơ sở dữ liệu
            var donvi = await _context.DonViToChuc
                .FirstOrDefaultAsync(dv => dv.MaDonVi == maDonVi);

            if (donvi == null)
            {
                return null; // Người dùng không tồn tại
            }

            // Ánh xạ từ entity sang DTO
            var donViDTO = new DonViToChucDTO
            {
                TenDonVi = donvi.TenDonVi
            };

            return donViDTO;
        }
        public bool Update(DonViToChuc model)
        {
            var entity = _context.DonViToChuc.FirstOrDefault(x => x.MaDonVi == model.MaDonVi);
            if (entity == null) return false;

            entity.TenDonVi = model.TenDonVi;
            _context.SaveChanges();
            return true;
        }
    }
}
