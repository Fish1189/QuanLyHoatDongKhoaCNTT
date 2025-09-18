using Microsoft.AspNetCore.Mvc;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Services.ThuService;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ThuController : ControllerBase
    {
        private readonly IThuService _thuService;

        public ThuController(IThuService thuService)
        {
            _thuService = thuService;
        }

        [HttpPost("gui")]
        public async Task<IActionResult> GuiThu([FromForm] ThuRequestDto request)
        {
            await _thuService.GuiThuAsync(request);
            return Ok(new { message = "Gửi thư thành công." });
        }

        [HttpPost("thu-nhap")]
        public async Task<IActionResult> ThuNhap([FromForm] ThuRequestDto request)
        {
            await _thuService.ThuNhapAsync(request);
            return Ok(new { message = "Thư chưa được gửi nên đưa vào thư nháp." });
        }

        [HttpGet("thu-da-gui/{maNguoiDung}")]
        public async Task<IActionResult> GetThuDaGui(string maNguoiDung)
        {
            var result = await _thuService.LayThuDaGuiAsync(maNguoiDung);
            if (!result.Any())
            {
                return NotFound(new { message = "Không có thư nào đã gửi." });
            }
            return Ok(result);
        }

        [HttpGet("thu-da-nhan/{maNguoiDung}")]
        public async Task<IActionResult> GetThuDaNhan(string maNguoiDung)
        {
            var result = await _thuService.LayThuDaNhanAsync(maNguoiDung);
            if (!result.Any())
            {
                return NotFound(new { message = "Không có thư nào đã nhận." });
            }
            return Ok(result);
        }

        [HttpDelete("thu-da-gui")]
        public async Task<IActionResult> XoaThuGui([FromQuery] string maThu, [FromQuery] string maNguoiGui)
        {
            var result = await _thuService.XoaThuGuiAsync(maThu, maNguoiGui);
            if (!result)
                return NotFound(new { message = "Không tìm thấy thư cần xóa." });

            return Ok(new { message = "Đã xóa thư đã gửi." });
        }

        [HttpDelete("thu-da-nhan")]
        public async Task<IActionResult> XoaThuNhan([FromQuery] string maThu, [FromQuery] string maNguoiNhan)
        {
            var result = await _thuService.XoaThuNhanAsync(maThu, maNguoiNhan);
            if (!result)
                return NotFound(new { message = "Không tìm thấy thư cần xóa." });

            return Ok(new { message = "Đã xóa thư đã nhận." });
        }

        [HttpPost("cap-nhat-da-doc")]
        public async Task<IActionResult> CapNhatTrangThaiDaDoc([FromBody] CapNhatTrangThaiDocRequest request)
        {
            await _thuService.CapNhatTrangThaiDaDocAsync(request.MaThu, request.MaNguoiNhan);
            return Ok(new { message = "Đã cập nhật trạng thái đọc." });
        }

        [HttpGet("tim-thu-da-gui")]
        public async Task<IActionResult> TimThuDaGuiTheoEmail(string maNguoiDung, string email)
        {
            var thuDaGui = await _thuService.TimThuDaGuiTheoEmailAsync(maNguoiDung, email);

            if (thuDaGui == null || !thuDaGui.Any())
            {
                return NotFound(new { message = "Không tìm thấy thư đã gửi đến email này." });
            }

            return Ok(thuDaGui);
        }

        [HttpGet("tim-thu-da-nhan")]
        public async Task<IActionResult> TimThuDaNhanTheoEmail(string maNguoiDung, string email)
        {
            var thuDaNhan = await _thuService.TimThuDaNhanTheoEmailAsync(maNguoiDung, email);

            if (thuDaNhan == null || !thuDaNhan.Any())
            {
                return NotFound(new { message = "Không tìm thấy thư đã nhận từ email này." });
            }

            return Ok(thuDaNhan);
        }

        [HttpGet("da-xoa/{maNguoiDung}")]
        public async Task<IActionResult> LayTatCaThuDaXoa(string maNguoiDung)
        {
            var thuDaXoa = await _thuService.LayTatCaThuDaXoa(maNguoiDung);
            if (thuDaXoa == null || !thuDaXoa.Any())
                return NotFound("Không có thư đã xóa nào.");

            return Ok(thuDaXoa);
        }

        [HttpDelete("xoa-thu-db/{maThu}")]
        public async Task<IActionResult> XoaThuHoanToan(string maThu)
        {
            var result = await _thuService.XoaThuHoanToanAsync(maThu);
            if (!result)
                return NotFound("Không tìm thấy thư.");

            return Ok("Đã xóa thư vĩnh viễn.");
        }

        [HttpGet("chua-gui/{maNguoiGui}")]
        public async Task<IActionResult> LayTatCaThuChuaGuiTheoNguoiGui(string maNguoiGui)
        {
            var danhSachThu = await _thuService.LayTatCaThuChuaGuiTheoNguoiGuiAsync(maNguoiGui);
            return Ok(danhSachThu);
        }


    }

}
