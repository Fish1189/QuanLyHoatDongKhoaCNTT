using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Web_QL_HoatDong_Khoa_CNTT.Data;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class DatabaseService
    {
        private readonly IConfiguration _config;
        private readonly string _connectionString;
        private readonly ApplicationDbContext _context;

        public DatabaseService(IConfiguration config, IWebHostEnvironment env, ApplicationDbContext context)
        {
            _config = config;
            _connectionString = _config.GetConnectionString("DefaultConnection");
            _context = context;
        }

        public async Task<string> BackupDatabaseAsync(bool isAuto = false, string? maNguoiDung = null)
        {
            var dbName = _config["BackupSettings:DatabaseName"];
            var backupFolder = _config["BackupSettings:BackupFolder"];
            var fileName = $"{dbName}_{DateTime.Now:yyyyMMddHHmmss}.bak";
            var fullPath = Path.Combine(backupFolder, fileName);

            var query = $"BACKUP DATABASE [{dbName}] TO DISK = '{fullPath}' WITH INIT;";

            using var conn = new SqlConnection(_connectionString);
            using var cmd = new SqlCommand(query, conn);
            await conn.OpenAsync();
            await cmd.ExecuteNonQueryAsync();

            var log = new LichSuBackupRestore
            {
                FileName = fileName,
                ThoiGian = DateTime.Now,
                LoaiThaoTac = "Backup",
                IsAuto = isAuto,
                MaNguoiDung = maNguoiDung
            };
            _context.LichSuBackupRestore.Add(log);
            await _context.SaveChangesAsync();

            return fileName;
        }

        public async Task<string> RestoreDatabaseAsync(string fileName, string? maNguoiDung = null)
        {
            var dbName = _config["BackupSettings:DatabaseName"];
            var backupFolder = _config["BackupSettings:BackupFolder"];
            var filePath = Path.Combine(backupFolder, fileName);

            if (!File.Exists(filePath))
                throw new FileNotFoundException("Không tìm thấy file backup", filePath);

            string logicalDataName = "", logicalLogName = "";

            var builder = new SqlConnectionStringBuilder(_connectionString)
            {
                InitialCatalog = "master"
            };

            using var conn = new SqlConnection(builder.ConnectionString);
            await conn.OpenAsync();

            // Lấy logical name
            using (var cmd = new SqlCommand($"RESTORE FILELISTONLY FROM DISK = @file", conn))
            {
                cmd.Parameters.AddWithValue("@file", filePath);
                using var reader = await cmd.ExecuteReaderAsync();
                while (await reader.ReadAsync())
                {
                    var type = reader["Type"].ToString();
                    if (type == "D") logicalDataName = reader["LogicalName"].ToString();
                    if (type == "L") logicalLogName = reader["LogicalName"].ToString();
                }
            }

            if (string.IsNullOrEmpty(logicalDataName) || string.IsNullOrEmpty(logicalLogName))
                throw new Exception("Không lấy được logical file name từ file backup.");

            var dataPath = Path.Combine(backupFolder, $"{dbName}.mdf");
            var logPath = Path.Combine(backupFolder, $"{dbName}_log.ldf");

            var restoreQuery = $@"
ALTER DATABASE [{dbName}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
RESTORE DATABASE [{dbName}]
FROM DISK = @file
WITH REPLACE,
MOVE @dataName TO @dataPath,
MOVE @logName TO @logPath;
ALTER DATABASE [{dbName}] SET MULTI_USER;
";

            using var restoreCmd = new SqlCommand(restoreQuery, conn);
            restoreCmd.Parameters.AddWithValue("@file", filePath);
            restoreCmd.Parameters.AddWithValue("@dataName", logicalDataName);
            restoreCmd.Parameters.AddWithValue("@logName", logicalLogName);
            restoreCmd.Parameters.AddWithValue("@dataPath", dataPath);
            restoreCmd.Parameters.AddWithValue("@logPath", logPath);

            try
            {
                await restoreCmd.ExecuteNonQueryAsync();
            }
            catch (Exception ex)
            {
                // Log hoặc throw cụ thể hơn
                throw new Exception("Restore thất bại: " + ex.Message, ex);
            }

            _context.LichSuBackupRestore.Add(new LichSuBackupRestore
            {
                FileName = fileName,
                ThoiGian = DateTime.Now,
                LoaiThaoTac = "Restore",
                IsAuto = false,
                MaNguoiDung = maNguoiDung
            });
            await _context.SaveChangesAsync();

            return "Restore thành công";
        }



        public async Task<List<BackupRestoreHistoryDto>> GetBackupRestoreHistoryAsync()
        {
            var result = await _context.LichSuBackupRestore
                .Include(x => x.NguoiDung)
                .OrderByDescending(x => x.ThoiGian)
                .Select(x => new BackupRestoreHistoryDto
                {
                    Id = x.Id,
                    FileName = x.FileName,
                    ThoiGian = x.ThoiGian,
                    LoaiThaoTac = x.LoaiThaoTac,
                    IsAuto = x.IsAuto,
                    MaNguoiDung = x.MaNguoiDung,
                    TenNguoiDung = x.NguoiDung != null ? x.NguoiDung.HoTen : "Hệ thống"
                })
                .ToListAsync();

            return result;
        }

    }
}
