using Microsoft.AspNetCore.Mvc;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DeXuatHoSoController : ControllerBase
    {

        private readonly DeXuatHoSoService _service;

        public DeXuatHoSoController(DeXuatHoSoService service)
        {
            _service = service;
        }

        [HttpGet("nguoi-gui/{maNguoiGui}")]
        public async Task<IActionResult> LayTheoNguoiGui(string maNguoiGui)
        {
            var ds = await _service.LayTheoNguoiGui_HS(maNguoiGui);
            return Ok(ds);
        }

        [HttpGet("hoso/theo-nguoi-gui/da-duyet/{maNguoiGui}")]
        public async Task<IActionResult> LayDaDuyetTheoNguoiGui_HS(string maNguoiGui)
        {
            var result = await _service.LayDaDuyetTheoNguoiGui_HS(maNguoiGui);
            return Ok(result);
        }

        [HttpGet("hoso/theo-nguoi-gui/tu-choi/{maNguoiGui}")]
        public async Task<IActionResult> LayTuChoiTheoNguoiGui_HS(string maNguoiGui)
        {
            var result = await _service.LayTuChoiTheoNguoiGui_HS(maNguoiGui);
            return Ok(result);
        }

        [HttpGet("hoso/theo-nguoi-gui/cho-duyet/{maNguoiGui}")]
        public async Task<IActionResult> LayChuaDuyetTheoNguoiGui_HS(string maNguoiGui)
        {
            var result = await _service.LayChuaDuyetTheoNguoiGui_HS(maNguoiGui);
            return Ok(result);
        }


        [HttpGet("cap/{cap}")]
        public async Task<IActionResult> LayTheoCap(string cap)
        {
            var ds = await _service.LayTheoCap_HS(cap);
            return Ok(ds);
        }

        [HttpGet("trang-thai/da-duyet")]
        public async Task<IActionResult> LayDaDuyet(string cap)
        {
            var ds = await _service.LayDaDuyet_HS(cap);
            return Ok(ds);
        }

        [HttpGet("trang-thai/tu-choi")]
        public async Task<IActionResult> LayTuChoi(string cap)
        {
            var ds = await _service.LayTuChoi_HS(cap);
            return Ok(ds);
        }

        [HttpGet("trang-thai/chua-duyet")]
        public async Task<IActionResult> LayChuaDuyet(string cap)
        {
            var ds = await _service.LayChuaDuyet_HS(cap);
            return Ok(ds);
        }

        [HttpPost("tao")]
        public async Task<IActionResult> Tao([FromForm] TaoDeXuatHoSoDto request)
        {
            var result = await _service.TaoDeXuatHoSoAsync(request);
            return result ? Ok("Tạo đề xuất thành công") : BadRequest("Tạo đề xuất thất bại");
        }


        [HttpPut("duyet")]
        public async Task<IActionResult> Duyet([FromBody] DuyetDto dto)
        {
            var result = await _service.DuyetDeXuatHoSo(dto.MaDeXuat, dto.TrangThai, dto.LyDo);
            return result ? Ok("Duyệt thành công") : NotFound("Không tìm thấy chi tiết");
        }

    }

}
