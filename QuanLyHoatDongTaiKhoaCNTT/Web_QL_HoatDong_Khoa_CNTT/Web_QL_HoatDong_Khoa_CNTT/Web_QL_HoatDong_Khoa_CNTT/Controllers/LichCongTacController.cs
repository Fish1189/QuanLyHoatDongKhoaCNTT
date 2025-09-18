using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LichCongTacController : ControllerBase
    {
        private readonly LichCongTacService _lichService;

        public LichCongTacController(LichCongTacService lichService)
        {
            _lichService = lichService;
        }

        [HttpPost("TaoMoi")]
        public async Task<IActionResult> TaoLichCongTac([FromForm] TaoLichCongTacDTO model)
        {
            var maLich = await _lichService.TaoLichAsync(model);
            return Ok(new { message = "Tạo lịch công tác thành công", MaLichCongTac = maLich });
        }
        [HttpPost("ThemNguoiThamGia")]
        public async Task<IActionResult> ThemNguoiThamGia([FromBody] ThemNguoiThamGiaDTO request)
        {
            var (IsSuccess, Message) = await _lichService.ThemNguoiThamGiaAsync(request);

            if (!IsSuccess)
            {
                if (Message.Contains("đã được thêm"))
                    return Conflict(new { message = Message });

                return BadRequest(new { message = Message });
            }

            return Ok(new { message = Message });
        }
        [HttpPost("xoanguoithamgia")]
        public IActionResult XoaNguoiThamGia([FromBody] XoaNguoiThamGiaRequest request)
        {
            try
            {
                bool result = _lichService.XoaNguoiThamGia(request.MaLichCongTac, request.MaNguoiDung);
                if (result)
                    return Ok(new { message = "Xóa người tham gia thành công." });
                else
                    return NotFound(new { message = "Người tham gia không tồn tại." });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Lỗi server: " + ex.Message });
            }
        }
        [HttpGet("danhsachthamgia/{maLich}")]
        public async Task<IActionResult> GetDanhSachNguoiThamGia(string maLich)
        {
            var danhSach = await _lichService.GetDanhSachNguoiThamGiaAsync(maLich);

            if (danhSach == null || !danhSach.Any())
                return NotFound(new { message = "Chưa có người tham gia nào." });

            return Ok(danhSach);
        }
        [HttpGet("admin/danhsach")]
        public async Task<IActionResult> LayTatCaLichCongTac()
        {
            try
            {
                var danhSach = await _lichService.LayTatCaLichCongTacAsync();
                return Ok(danhSach);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Lỗi khi lấy danh sách lịch công tác", error = ex.Message });
            }
        }
        [HttpPut("danh-dau-doc")]
        public async Task<IActionResult> DanhDauDaDoc([FromBody] LichDocRequest request)
        {
            var ok = await _lichService.DanhDauDaDocAsync(request.MaLichCongTac, request.MaNguoiDung);
            if (!ok)
                return NotFound(new { message = "Không tìm thấy bản ghi cần cập nhật." });

            return Ok(new { message = "Đã đánh dấu lịch là đã đọc." });
        }
        [HttpGet("nguoidung/{maNguoiDung}")]
        public async Task<IActionResult> LayLichTheoNguoiDung(string maNguoiDung)
        {
            var data = await _lichService.LayLichTheoNguoiDungAsync(maNguoiDung);
            return Ok(data);
        }
        [HttpGet("LayTatCaLichNguoiDung")]
        public async Task<IActionResult> LayTatCaLichNguoiDung()
        {
            var data = await _lichService.LayLichTatCaLichNguoiDung();
            return Ok(data);
        }
        [HttpDelete("xoa/{maLich}")]
        public async Task<IActionResult> XoaLich(string maLich)
        {
            try
            {
                var thanhCong = await _lichService.XoaLichCongTacAsync(maLich);
                if (!thanhCong)
                {
                    return NotFound(new { message = "Không tìm thấy lịch công tác." });
                }

                return Ok(new { message = "Xoá thành công." });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Lỗi server.", error = ex.Message });
            }
        }
    }
}
