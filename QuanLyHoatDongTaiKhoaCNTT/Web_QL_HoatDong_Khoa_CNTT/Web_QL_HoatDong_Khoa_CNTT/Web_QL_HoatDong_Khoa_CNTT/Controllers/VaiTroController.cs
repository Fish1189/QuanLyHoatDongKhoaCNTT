using Microsoft.AspNetCore.Mvc;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Services;


namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class VaiTroController : ControllerBase
    {
        private readonly VaiTroService _vaiTroService;

        public VaiTroController(VaiTroService vaiTroService)
        {
            _vaiTroService = vaiTroService;
        }

        // API tạo vai trò
        [HttpPost]
        public async Task<IActionResult> CreateVaiTro([FromBody] VaiTroDTO vaiTroDTO)
        {
            if (vaiTroDTO == null)
            {
                return BadRequest("Dữ liệu không hợp lệ");
            }

            var result = await _vaiTroService.CreateVaiTroAsync(vaiTroDTO);

            return CreatedAtAction(nameof(CreateVaiTro), result);
        }

        // API xem tất cả vai trò
        [HttpGet]
        public async Task<IActionResult> GetVaiTros()
        {
            var vaiTros = await _vaiTroService.GetVaiTrosAsync();
            return Ok(vaiTros);
        }

        [HttpGet("lay-thong-tin/{maVaiTro}")]
        public async Task<IActionResult> GetThongTinVaiTro(string maVaiTro)
        {
            var vaitro = await _vaiTroService.GetVaiTroByMaVaiTroAsync(maVaiTro);

            if (vaitro == null)
            {
                return NotFound(new { message = "Không tìm thấy." });
            }

            return Ok(vaitro);
        }
        [HttpGet("layvaitrovoima")]
        public async Task<IActionResult> GetVaiTroVoiMa()
        {
            var vaiTros = await _vaiTroService.GetVaiTroVoiMaAsync();
            return Ok(vaiTros);
        }
    }
}
