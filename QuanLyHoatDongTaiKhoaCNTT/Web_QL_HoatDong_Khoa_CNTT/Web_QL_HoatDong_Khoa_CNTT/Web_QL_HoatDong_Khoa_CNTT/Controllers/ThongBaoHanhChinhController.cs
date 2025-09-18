using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ThongBaoHanhChinhController : ControllerBase
    {

        private readonly ThongBaoHanhChinhService _thongBaoService;
        private readonly ApplicationDbContext _context;

        public ThongBaoHanhChinhController(ThongBaoHanhChinhService thongBaoService, ApplicationDbContext context)
        {
            _thongBaoService = thongBaoService;
            _context = context;
        }

        [HttpGet("tat-ca")]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var result = await _thongBaoService.GetAllThongBaoAsync(page, pageSize);
            if (!result.Items.Any())
                return NotFound("Không có thông báo nào");

            return Ok(result);
        }

        [HttpGet("thong-bao")]
        public async Task<IActionResult> GetThongBao([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var result = await _thongBaoService.GetThongBaoByLoaiAsync("thong_bao", page, pageSize);
            if (!result.Items.Any())
                return NotFound("Không có thông báo nào");

            return Ok(result);
        }

        [HttpGet("quy-che")]
        public async Task<IActionResult> GetQuyChe([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var result = await _thongBaoService.GetThongBaoByLoaiAsync("quy_che", page, pageSize);
            if (!result.Items.Any())
                return NotFound("Không có thông báo nào");

            return Ok(result);
        }

        [HttpGet("quyet-dinh")]
        public async Task<IActionResult> GetQuyetDinh([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var result = await _thongBaoService.GetThongBaoByLoaiAsync("quyet_dinh", page, pageSize);
            if (!result.Items.Any())
                return NotFound("Không có thông báo nào");

            return Ok(result);
        }

        [HttpGet("ke-hoach")]
        public async Task<IActionResult> GetKeHoach([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var result = await _thongBaoService.GetThongBaoByLoaiAsync("ke_hoach", page, pageSize);
            if (!result.Items.Any())
                return NotFound("Không có thông báo nào");

            return Ok(result);
        }

        [HttpPost("add")]
        public async Task<IActionResult> AddThongBao([FromForm] ThongBaoFormData form)
        {
            try
            {
            var thongBao = await _thongBaoService.ThemThongBaoAsync(form.TieuDe, form.NoiDung, form.MaNguoiGui, form.File);
            return Ok(new
                {
                    message = "Thêm thông báo thành công",
                    thongBaoId = thongBao.MaThongBao,
                    loaiThongBao = thongBao.LoaiThongBao
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPut("cap-nhat")]
        public async Task<IActionResult> CapNhatThongBao([FromBody] CapNhatThongBaoDto dto)
        {
            try
            {
                var ketQua = await _thongBaoService.CapNhatThongBaoAsync(dto);
                return Ok(new { message = "Cập nhật thành công." });
            }
            catch (UnauthorizedAccessException ex)
            {
                return StatusCode(403, new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

    }
}
