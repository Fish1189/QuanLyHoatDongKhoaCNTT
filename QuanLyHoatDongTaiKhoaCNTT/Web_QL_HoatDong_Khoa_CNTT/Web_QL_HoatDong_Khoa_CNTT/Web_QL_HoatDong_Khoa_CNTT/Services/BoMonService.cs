using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Helper;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class BoMonService
    {
        private readonly ApplicationDbContext _context;

        public BoMonService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<object> CreateBoMonAsync(BoMonDTO boMonDTO)
        {
            var lastBoMon = await _context.BoMon
                .OrderByDescending(bm => bm.MaBoMon)
                .FirstOrDefaultAsync();

            string newMaBoMon = "BM" + (lastBoMon != null ? (int.Parse(lastBoMon.MaBoMon.Substring(2)) + 1).ToString("D3") : "001");

            var bomon = new BoMon
            {
                MaBoMon = newMaBoMon,
                TenBoMon = boMonDTO.TenBoMon
            };

            _context.BoMon.Add(bomon);
            await _context.SaveChangesAsync();

            return new
            {
                mabomon = bomon.MaBoMon,
                tenbomon = bomon.TenBoMon
            };
        }

        public async Task<List<BoMon>> GetBoMonsAsync()
        {
            return await _context.BoMon.ToListAsync();
        }

        public async Task<BoMonDTO> GetBoMonByMaBoMonAsync(string maBoMon)
        {

            // Tìm người dùng trong cơ sở dữ liệu
            var bomon = await _context.BoMon
                .FirstOrDefaultAsync(bm => bm.MaBoMon == maBoMon);

            if (bomon == null)
            {
                return null; // Người dùng không tồn tại
            }

            // Ánh xạ từ entity sang DTO
            var boMonDTO = new BoMonDTO
            {
                TenBoMon = bomon.TenBoMon
            };

            return boMonDTO;
        }
        public bool Update(BoMon model)
        {
            var entity = _context.BoMon.FirstOrDefault(x => x.MaBoMon == model.MaBoMon);
            if (entity == null) return false;

            entity.TenBoMon = model.TenBoMon;
            _context.SaveChanges();
            return true;
        }
    }
}
