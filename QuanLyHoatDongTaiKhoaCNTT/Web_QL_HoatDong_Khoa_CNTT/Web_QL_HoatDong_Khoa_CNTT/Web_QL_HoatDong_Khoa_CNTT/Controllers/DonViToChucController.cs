using Microsoft.AspNetCore.Mvc;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class DonViToChucController : ControllerBase
    {
        private readonly DonViToChucService _donViService;

        public DonViToChucController(DonViToChucService donViService)
        {
            _donViService = donViService;
        }

        // API tạo bo mon
        [HttpPost]
        public async Task<IActionResult> CreateDonVi([FromBody] DonViToChucDTO donViDTO)
        {
            if (donViDTO == null)
            {
                return BadRequest("Dữ liệu không hợp lệ");
            }

            var result = await _donViService.CreateDonViAsync(donViDTO);

            return CreatedAtAction(nameof(CreateDonVi), result);
        }

        // API xem tất cả bo mon
        [HttpGet]
        public async Task<IActionResult> GetDonVis()
        {
            var donVis = await _donViService.GetDonVisAsync();
            return Ok(donVis);
        }

        [HttpGet("lay-thong-tin/{maDonVi}")]
        public async Task<IActionResult> GetThongTinDonVi(string maDonVi)
        {
            var donvi = await _donViService.GetDonViByMaDonViAsync(maDonVi);

            if (donvi == null)
            {
                return NotFound(new { message = "Không tìm thấy." });
            }

            return Ok(donvi);
        }

        [HttpPut]
        public IActionResult Update([FromBody] DonViToChuc model)
        {
            var success = _donViService.Update(model);
            return success ? Ok("Cập nhật thành công") : NotFound("Không tìm thấy đơn vị");
        }
    }
}
