using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class VaiTroService
    {
        // Đảm bảo chỉ có một _context kiểu ApplicationDbContext
        private readonly ApplicationDbContext _context;

        public VaiTroService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<string> CreateVaiTroAsync(VaiTroDTO vaiTroDTO)
        {
            if (vaiTroDTO == null || string.IsNullOrEmpty(vaiTroDTO.TenVaiTro))
            {
                throw new ArgumentException("Dữ liệu vai trò không hợp lệ.");
            }

            // Kiểm tra xem TenVaiTro đã tồn tại chưa
            var existingVaiTro = await _context.VaiTro
                .AnyAsync(vt => vt.TenVaiTro == vaiTroDTO.TenVaiTro);
            if (existingVaiTro)
            {
                throw new ArgumentException($"Vai trò '{vaiTroDTO.TenVaiTro}' đã tồn tại.");
            }

            // Tạo mã vai trò mới (VD: VT0001, VT0002)
            var lastVaiTro = await _context.VaiTro
                .OrderByDescending(vt => vt.MaVaiTro)
                .FirstOrDefaultAsync();
            string newMaVaiTro = "VT" + (lastVaiTro != null ? (int.Parse(lastVaiTro.MaVaiTro.Substring(2)) + 1).ToString("D4") : "0001");

            var vaiTro = new VaiTro
            {
                MaVaiTro = newMaVaiTro,
                TenVaiTro = vaiTroDTO.TenVaiTro
            };

            _context.VaiTro.Add(vaiTro);
            await _context.SaveChangesAsync();

            return newMaVaiTro;
        }

        public async Task<List<VaiTroDTO>> GetVaiTrosAsync()
        {
            return await _context.VaiTro
                .Select(vt => new VaiTroDTO
                {
                    TenVaiTro = vt.TenVaiTro
                })
                .ToListAsync();
        }

        public async Task<VaiTroDTO> GetVaiTroByMaVaiTroAsync(string maVaiTro)
        {
            if (string.IsNullOrEmpty(maVaiTro))
            {
                throw new ArgumentException("Mã vai trò không hợp lệ.");
            }

            var vaiTro = await _context.VaiTro
                .FirstOrDefaultAsync(vt => vt.MaVaiTro == maVaiTro);

            if (vaiTro == null)
            {
                return null;
            }

            return new VaiTroDTO
            {
                TenVaiTro = vaiTro.TenVaiTro
            };
        }
        public async Task<List<VaiTroVoiMaDTO>> GetVaiTroVoiMaAsync()
        {
            return await _context.VaiTro
                .Select(vt => new VaiTroVoiMaDTO
                {
                    MaVaiTro = vt.MaVaiTro,
                    TenVaiTro = vt.TenVaiTro
                })
                .ToListAsync();
        }
    }
}