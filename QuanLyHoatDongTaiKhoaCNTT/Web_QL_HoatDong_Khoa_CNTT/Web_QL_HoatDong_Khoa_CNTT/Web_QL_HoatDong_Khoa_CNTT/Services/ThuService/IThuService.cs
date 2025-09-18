using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services.ThuService
{
    public interface IThuService
    {

        Task CapNhatTrangThaiDaDocAsync(string maThu, string maNguoiNhan);
        Task GuiThuAsync(ThuRequestDto request);
        Task ThuNhapAsync(ThuRequestDto request);
        Task<IEnumerable<object>> LayThuDaGuiAsync(string maNguoiDung);
        Task<IEnumerable<object>> LayThuDaNhanAsync(string maNguoiDung);
        Task<IEnumerable<object>> TimThuDaGuiTheoEmailAsync(string maNguoiGui, string emailNguoiNhan);
        Task<IEnumerable<object>> TimThuDaNhanTheoEmailAsync(string maNguoiNhan, string emailNguoiGui);
        Task<bool> XoaThuGuiAsync(string maThu, string maNguoiGui);
        Task<bool> XoaThuNhanAsync(string maThu, string maNguoiNhan);
        Task<List<ThuDaXoaDto>> LayTatCaThuDaXoa(string maNguoiDung);
        Task<bool> XoaThuHoanToanAsync(string maThu);
        Task<IEnumerable<Thu>> LayTatCaThuChuaGuiTheoNguoiGuiAsync(string maNguoiGui);

    }
}
