using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BoMonController : ControllerBase
    {

        private readonly BoMonService _boMonService;

        public BoMonController(BoMonService boMonService)
        {
            _boMonService = boMonService;
        }

        // API tạo bo mon
        [HttpPost]
        public async Task<IActionResult> CreateBoMon([FromBody] BoMonDTO boMonDTO)
        {
            if (boMonDTO == null)
            {
                return BadRequest("Dữ liệu không hợp lệ");
            }

            var result = await _boMonService.CreateBoMonAsync(boMonDTO);

            return CreatedAtAction(nameof(CreateBoMon), result);
        }

        // API xem tất cả bo mon
        [HttpGet]
        public async Task<IActionResult> GetBoMons()
        {
            var boMons = await _boMonService.GetBoMonsAsync();
            return Ok(boMons);
        }

        [HttpGet("lay-thong-tin/{maBoMon}")]
        public async Task<IActionResult> GetThongTinBoMon(string maBoMon)
        {
            var bomon = await _boMonService.GetBoMonByMaBoMonAsync(maBoMon);

            if (bomon == null)
            {
                return NotFound(new { message = "Không tìm thấy." });
            }

            return Ok(bomon);
        }

        [HttpPut]
        public IActionResult Update([FromBody] BoMon model)
        {
            var success = _boMonService.Update(model);
            return success ? Ok("Cập nhật thành công") : NotFound("Không tìm thấy bộ môn");
        }
    }
}
