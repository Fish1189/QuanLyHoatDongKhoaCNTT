using Microsoft.AspNetCore.Mvc;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DeXuatCongViecController : ControllerBase
    {

        private readonly DeXuatCongViecService _service;

        public DeXuatCongViecController(DeXuatCongViecService service)
        {
            _service = service;
        }

        [HttpGet("nguoi-gui/{maNguoiGui}")]
        public async Task<IActionResult> LayTheoNguoiGui(string maNguoiGui)
        {
            var ds = await _service.LayTheoNguoiGui_CV(maNguoiGui);
            return Ok(ds);
        }

        [HttpGet("theo-nguoi-gui/da-duyet/{maNguoiGui}")]
        public async Task<IActionResult> LayDaDuyetTheoNguoiGui(string maNguoiGui)
        {
            var result = await _service.LayDaDuyetTheoNguoiGui_CV(maNguoiGui);
            return Ok(result);
        }

        [HttpGet("theo-nguoi-gui/tu-choi/{maNguoiGui}")]
        public async Task<IActionResult> LayTuChoiTheoNguoiGui(string maNguoiGui)
        {
            var result = await _service.LayTuChoiTheoNguoiGui_CV(maNguoiGui);
            return Ok(result);
        }


        [HttpGet("theo-nguoi-gui/cho-duyet/{maNguoiGui}")]
        public async Task<IActionResult> LayChuaDuyetTheoNguoiGui(string maNguoiGui)
        {
            var result = await _service.LayChuaDuyetTheoNguoiGui_CV(maNguoiGui);
            return Ok(result);
        }



        [HttpGet("cap/{cap}")]
        public async Task<IActionResult> LayTheoCap(string cap)
        {
            var ds = await _service.LayTheoCap_CV(cap);
            return Ok(ds);
        }

        [HttpGet("trang-thai/da-duyet")]
        public async Task<IActionResult> LayDaDuyet(string cap)
        {
            var ds = await _service.LayDaDuyet_CV(cap);
            return Ok(ds);
        }

        [HttpGet("trang-thai/tu-choi")]
        public async Task<IActionResult> LayTuChoi(string cap)
        {
            var ds = await _service.LayTuChoi_CV(cap);
            return Ok(ds);
        }

        [HttpGet("trang-thai/chua-duyet")]
        public async Task<IActionResult> LayChuaDuyet(string cap)
        {
            var ds = await _service.LayChuaDuyet_CV(cap);
            return Ok(ds);
        }

        [HttpPost("tao")]
        public async Task<IActionResult> Tao([FromBody] TaoDeXuatCongViecDto dto)
        {
            var result = await _service.TaoDeXuatCongViec(dto.TieuDe, dto.NoiDung, dto.Cap, dto.NguoiGui, dto.TruongNhom, dto.ThanhVienNhom);
            return result ? Ok("Tạo đề xuất thành công") : BadRequest("Tạo đề xuất thất bại");
        }

        [HttpPut("duyet")]
        public async Task<IActionResult> Duyet([FromBody] DuyetDto dto)
        {
            var result = await _service.DuyetDeXuatCongViec(dto.MaDeXuat, dto.TrangThai, dto.LyDo);
            return result ? Ok("Duyệt thành công") : NotFound("Không tìm thấy chi tiết");
        }

    }

}
