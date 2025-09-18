using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public interface INguoiDungService
    {
        Task<IEnumerable<NguoiDungDto>> GetNguoiDungByTenBoMonAsync(string tenBoMon);
        Task<NguoiDung> CapNhatNguoiDungAsync(UpdateUserDto nguoiDung);
        Task<bool> DoiTrangThaiAsync(string maNguoiDung);
        Task<bool> ResetMatKhauAsync(string maNguoiDung);
        Task<List<XemNguoiDungDTO>> GetDanhSachNguoiDungAsync();
        Task<List<DanhSachNguoiDungDTO>> GetDanhSachNguoiDungVoiMaAsync();
        Task<object> CreateNguoiDungAsync(NguoiDungDTO dto);
        Task<NguoiDungDTO> GetNguoiDungByMaNguoiDungAsync(string maNguoiDung);
        Task<NguoiDung> GetNguoiDungByEmailAsync(string email);
        Task<bool> ValidateOtpAsync(string email, string otp);
        void SaveOtpToCache(string email, string otp);
        Task<bool> UpdateNguoiDungAsync(string maNguoiDung, NguoiDungUpdateDTO updatedDto);
        Task<List<NguoiDungDto>> GetNguoiDungByBoMonAsync(string maBoMon);
        Task<PagedResult<XemNguoiDungDTO>> GetNguoiDungTheoTrangAsync(int pageNumber, int pageSize = 50);
      
    }
}