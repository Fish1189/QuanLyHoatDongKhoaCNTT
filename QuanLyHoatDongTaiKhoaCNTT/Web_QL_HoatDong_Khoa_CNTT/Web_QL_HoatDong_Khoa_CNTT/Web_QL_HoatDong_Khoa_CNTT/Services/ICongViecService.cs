using Web_QL_HoatDong_Khoa_CNTT.DTOs;

namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public interface ICongViecService
    {
        Task<List<CongViecDto>> GetAllTasksAsync(string filter);
        Task<CongViecDto> GetTaskByIdAsync(string taskId);
        Task<List<NguoiDungSimpleDto>> GetAllUsersAsync();
        Task<string> AssignTaskAsync(PhanCongRequest request);
        Task<string> CreateTaskAsync(string maNguoiGiao, CreateCongViecRequest request);
        Task<CongViecDto> GetDetailedTaskByIdAsync(string taskId);
        Task<string> CreateProgressReportAsync(CreateChiTietCongViecRequest request);
        Task<string> UpdateProgressReportAsync(string maChiTietCongViec, UpdateChiTietCongViecRequest request);
        Task<string> DeleteProgressReportAsync(string maChiTietCongViec);
        Task<List<ChiTietCongViecDto>> GetProgressReportsByTaskIdAsync(string maCongViec);
        Task<ChiTietCongViecDto> GetProgressReportByIdAsync(string maChiTietCongViec);
        Task<string> UpdateTaskAsync(string maCongViec, UpdateCongViecRequest request);
        Task<string> DeleteTaskAsync(string maCongViec);
        Task<List<CongViecDto>> GetTasksByBoMonAsync(string maBoMon);

        Task<ThongKeTongQuanDto> GetThongKeTongQuanAsync();
        Task<List<ThongKeNguoiThucHienDto>> GetThongKeTheoNguoiThucHienAsync();
        Task<List<ThongKeCongViecDto>> GetThongKeDanhSachAsync(string quarter, string month, string year, string nguoiThucHien, string loaiCongViec);
        Task<byte[]> ExportThongKeToExcelAsync(string quarter, string month, string year, string nguoiThucHien, string loaiCongViec);
        Task<List<CongViecDto>> GetCongViecByNguoiDungAsync(string maNguoiDung);
    }
}