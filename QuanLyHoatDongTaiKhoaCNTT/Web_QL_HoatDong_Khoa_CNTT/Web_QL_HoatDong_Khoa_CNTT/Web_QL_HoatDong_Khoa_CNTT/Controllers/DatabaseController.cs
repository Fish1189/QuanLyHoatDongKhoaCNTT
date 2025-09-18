using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Services;

namespace Web_QL_HoatDong_Khoa_CNTT.Controllers
{
    [ApiController]
    [Route("api/database")]
    public class DatabaseController : ControllerBase
    {

        private readonly DatabaseService _dbService;
        private readonly IConfiguration _config;
        public DatabaseController(DatabaseService dbService, IConfiguration config)
        {
            _dbService = dbService;
            _config = config;
        }

        [HttpPost("backup")]
        public async Task<IActionResult> Backup([FromBody] BackupRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.MaNguoiDung))
                return BadRequest("Thiếu mã người dùng");

            var fileName = await _dbService.BackupDatabaseAsync(false, request.MaNguoiDung);
            return Ok(new { message = "Backup thành công", file = fileName });
        }

        [HttpPost("restore")]
        public async Task<IActionResult> Restore([FromBody] RestoreRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.MaNguoiDung) || string.IsNullOrWhiteSpace(request.FileName))
                return BadRequest("Thiếu thông tin phục hồi");

            var result = await _dbService.RestoreDatabaseAsync(request.FileName, request.MaNguoiDung);
            return Ok(new { message = result });
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetBackupRestoreHistory()
        {
            var history = await _dbService.GetBackupRestoreHistoryAsync();
            return Ok(history);
        }

        [HttpGet("available-backups")]
        public IActionResult GetAvailableBackups()
        {
            var folder = _config["BackupSettings:BackupFolder"];
            var files = Directory.GetFiles(folder, "*.bak")
                .Select(Path.GetFileName)
                .OrderByDescending(name => name)
                .ToList();

            return Ok(files);
        }


    }
}
