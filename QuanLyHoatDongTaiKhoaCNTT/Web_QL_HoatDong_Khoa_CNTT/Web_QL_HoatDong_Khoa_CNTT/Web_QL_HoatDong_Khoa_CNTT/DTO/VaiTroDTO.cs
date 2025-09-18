using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Runtime.Serialization;
using Microsoft.AspNetCore.Http;

namespace Web_QL_HoatDong_Khoa_CNTT.DTOs
{
    // Công việc và chi tiết công việc
    public class CongViecDto
    {
        [Required]
        public string MaCongViec { get; set; }

        [Required]
        public string TieuDe { get; set; }

        [Required]
        public string MoTa { get; set; }

        [Required]
        public string NgayGiao { get; set; }

        [Required]
        public string NguoiGiao { get; set; }

        [StringLength(50)]
        public string MaBoMon { get; set; }

        public NguoiDungSimpleDto NguoiGiaoND { get; set; }

        public List<CongViecNguoiDungDto> NguoiThucHienND { get; set; } = new();

        public List<ChiTietCongViecDto> ChiTietCongViec { get; set; } = new();
    }

    public class CreateCongViecRequest
    {
        [Required]
        public string TieuDe { get; set; }

        [Required]
        public string MoTa { get; set; }

        [Required]
        public string NgayGiao { get; set; }

        [StringLength(50)]
        public string MaBoMon { get; set; }
    }

    public class UpdateCongViecRequest
    {
        [Required]
        public string TieuDe { get; set; }

        [Required]
        public string MoTa { get; set; }

        [Required]
        public string NgayGiao { get; set; }

        [StringLength(50)]
        public string MaBoMon { get; set; }
    }

    public class ChiTietCongViecDto
    {
        [Required]
        public string MaChiTietCongViec { get; set; }

        [Required]
        public bool TrangThai { get; set; }

        public string TienDo { get; set; }

        public int PhanTramHoanThanh { get; set; }

        public string DuongDanFile { get; set; }

        public string GiaiDoan { get; set; }
    }

    public class CreateChiTietCongViecRequest
    {
        public string MaCongViec { get; set; }
        public bool TrangThai { get; set; }
        public string TienDo { get; set; }
        public int PhanTramHoanThanh { get; set; }
        public string GiaiDoan { get; set; }

        public IFormFile? FileDinhKem { get; set; } // Đây là file được upload từ form
    }


    public class UpdateChiTietCongViecRequest
    {
        [Required]
        public bool TrangThai { get; set; }

        public string TienDo { get; set; }

        [Range(0, 100)]
        public int PhanTramHoanThanh { get; set; }

        [StringLength(255)]
        public string DuongDanFile { get; set; }

        [StringLength(100)]
        public string GiaiDoan { get; set; }
    }

    public class ProgressReportDto
    {
        public string MaCongViec { get; set; }
        public string TrangThai { get; set; }
        public string TienDo { get; set; }
        public string PhanTramHoanThanh { get; set; }
        public string GiaiDoan { get; set; }
        public IFormFile? DuongDanFile { get; set; }
    }

    // Phân công công việc
    public class CongViecNguoiDungDto
    {
        [Required]
        public string MaNguoiDung { get; set; }

        [Required]
        public string HoTen
        {
            get; set;
        }
        public string NgayHetHan { get; set; }
    }

    public class PhanCongRequest
    {
        [Required]
        public string MaCongViec { get; set; }

        [Required]
        public List<string> DanhSachMaNguoiDung { get; set; }

        public string NgayHetHan { get; set; }
    }

    // Người dùng và vai trò
    public class NguoiDungSimpleDto
    {
        [Required]
        public string MaNguoiDung { get; set; }

        [Required]
        public string HoTen { get; set; }
    }

    public class NguoiDungDto
    {
        public string MaNguoiDung { get; set; }
        public string HoTen { get; set; }
        public string SoDienThoai { get; set; }
        public string Email { get; set; }
        public DateOnly? NgaySinh { get; set; }
        public string CCCD { get; set; }
        public string MaDonVi { get; set; }
        public string MaBoMon { get; set; }
        public bool TrangThaiTaiKhoan { get; set; }
        public string MaVaiTro { get; set; }
        public string GioiTinh { get; set; }
        public string TenBoMon { get; set; }
    }

    public class NguoiDungDTO
    {
        public string HoTen { get; set; }
        public string SoDienThoai { get; set; }
        public string Email { get; set; }
        public string NgaySinh { get; set; }
        public string CCCD { get; set; }
        public string? MaDonVi { get; set; }
        public string? MaBoMon { get; set; }
        public string MaVaiTro { get; set; }
        public string TrangThaiTaiKhoan { get; set; }
        public string MatKhau { get; set; }
        public string GioiTinh { get; set; }
    }

    public class NguoiDungUpdateDTO
    {
        public string HoTen { get; set; }
        public string SoDienThoai { get; set; }
        public string Email { get; set; }
        public string NgaySinh { get; set; }
        public string CCCD { get; set; }
        public string MaDonVi { get; set; }
        public string MaBoMon { get; set; }
        public string TrangThaiTaiKhoan { get; set; }
        public string MaVaiTro { get; set; }
        public string GioiTinh { get; set; }
    }

    public class UpdateUserDto
    {
        public string MaNguoiDung { get; set; }
        public string HoTen { get; set; }
        public string SoDienThoai { get; set; }
        public string CCCD { get; set; }
        public string Email { get; set; }
        public DateTime? NgaySinh { get; set; }
        public string GioiTinh { get; set; }
        public string MaDonVi { get; set; }
        public string MaBoMon { get; set; }
        public string MaVaiTro { get; set; }
    }

    public class XemNguoiDungDTO
    {
        public string MaNguoiDung { get; set; }
        public string HoTen { get; set; }
        public string SoDienThoai { get; set; }
        public string Email { get; set; }
        public string NgaySinh { get; set; }
        public string CCCD { get; set; }
        public string TenDonVi { get; set; }
        public string TenBoMon { get; set; }
        public string TenVaiTro { get; set; }
        public string TrangThaiTaiKhoan { get; set; }
        public string GioiTinh { get; set; }
    }

    public class DanhSachNguoiDungDTO
    {
        public string MaNguoiDung { get; set; }
        public string HoTen { get; set; }
    }

    public class VaiTroDTO
    {
        public string TenVaiTro { get; set; }
    }

    public class DonViToChucDTO
    {
        public string TenDonVi { get; set; }
    }

    public class BoMonDTO
    {
        public string TenBoMon { get; set; }
    }

    public class NguoiThamGiaDTO
    {
        public string MaNguoiDung { get; set; }
        public string HoTen { get; set; }
        public bool TrangThai { get; set; }
    }

    // Lịch công tác
    public class TaoLichCongTacDTO
    {
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public DateTime ThoiGian { get; set; }
        public string DiaDiem { get; set; }
        public string MaNguoiGiao { get; set; }
        public IFormFile? TaiLieu { get; set; }
    }

    public class ThemNguoiThamGiaDTO
    {
        public string MaLichCongTac { get; set; }
        public string MaNguoiDung { get; set; }
        public bool TrangThai { get; set; }
    }

    public class LichCongTacViewDTO
    {
        public string MaLichCongTac { get; set; }
        public string TieuDe { get; set; }
        public string DiaDiem { get; set; }
        public string NoiDung { get; set; }
        public DateTime ThoiGian { get; set; }
        public string MaNguoiGiao { get; set; }
        public string TenNguoiGiao { get; set; }
        public bool TrangThai { get; set; }
        public string? TaiLieu { get; set; }
        public List<string> DanhSachTenNguoiThamGia { get; set; }
    }

    public class LichCongTacDTO
    {
        public string MaLichCongTac { get; set; }
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public DateTime ThoiGian { get; set; }
        public string DiaDiem { get; set; }
        public string MaNguoiGiao { get; set; }
        public string HoTenNguoiGiao { get; set; }
        public string TaiLieu { get; set; }
    }

    public class XoaNguoiThamGiaRequest
    {
        public string MaLichCongTac { get; set; }
        public string MaNguoiDung { get; set; }
    }

    public class LichDocRequest
    {
        public string MaLichCongTac { get; set; }
        public string MaNguoiDung { get; set; }
    }

    // Thông báo
    public class ThongBaoDTO
    {
        public string MaThongBao { get; set; }
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public string TenLoaiThongBao { get; set; }
        public string TaiLieu { get; set; }
        public string NgayGui { get; set; }
        public string TenNguoiGui { get; set; }
        public bool DaXem { get; set; }
    }

    public class GuiThongBaoFormData
    {
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public string LoaiThongBaoId { get; set; }
        public string MaNguoiGui { get; set; }
        public IFormFile? TaiLieu { get; set; }
    }

    // Đăng nhập và OTP
    public class LoginModel
    {
        public string Username { get; set; }
        public string Password { get; set; }
    }

    public class SendOtpRequest
    {
        public string Email { get; set; }
    }

    public class ChangePassword
    {
        public string Email { get; set; }
        public string Otp { get; set; }
        public string NewPassword { get; set; }
    }

    public class OtpRecord
    {
        public string Otp { get; set; }
        public DateTime Timestamp { get; set; }
    }

    public class EmailSettings
    {
        public string Host { get; set; }
        public int Port { get; set; }
        public string Username { get; set; }
        public string Password { get; set; }
        public string FromEmail { get; set; }
    }

    // Thống kê
    public class ThongKeTongQuanDto
    {
        public int TotalTasks { get; set; }
        public int CompletedTasks { get; set; }
        public int InProgressTasks { get; set; }
    }

    public class ThongKeNguoiThucHienDto
    {
        public string MaNguoiThucHien { get; set; }
        public string TenNguoiThucHien { get; set; }
        public int SoCongViec { get; set; }
    }

    public class ThongKeCongViecDto
    {
        public string MaCongViec { get; set; }
        public string TieuDe { get; set; }
        public string NguoiThucHien { get; set; }
        public string TenNguoiThucHien { get; set; }
        public bool? TrangThai { get; set; }
    }

    // Enum cho trạng thái tài khoản
    public enum TrangThaiTaiKhoan
    {
        [EnumMember(Value = "Đang hoạt động")]
        DangHoatDong = 1,

        [EnumMember(Value = "Bị khóa")]
        BiKhoa = 0,
    }

    public class ThuRequestDto
    {
        public string TieuDe { get; set; }
        public string NoiDung { get; set; } // Lưu HTML
        public string MaNguoiGui { get; set; }
        public List<string> DanhSachNguoiNhan { get; set; }
        public List<IFormFile>? TapTinDinhKem { get; set; } // File đính kèm
    }

    public class NguoiDungPhanCongDTO
    {
        public string MaNguoiDung { get; set; }
        public string HoTen { get; set; }
        public string SoDienThoai { get; set; }
        public string Email { get; set; }
        public DateOnly NgaySinh { get; set; } // DateOnly, không nullable
        public string CCCD { get; set; }
        public string MaDonVi { get; set; }
        public string MaBoMon { get; set; }
        public bool TrangThaiTaiKhoan { get; set; }
        public string MaVaiTro { get; set; }
        public string GioiTinh { get; set; }
    }


    public class CapNhatTrangThaiDocRequest
    {
        public string MaThu { get; set; }
        public string MaNguoiNhan { get; set; }
    }

    public class TaoDeXuatCongViecDto
    {
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public string Cap { get; set; }
        public string NguoiGui { get; set; }
        public string TruongNhom { get; set; }
        public List<string> ThanhVienNhom { get; set; }
    }

    public class DuyetDto
    {
        public string MaDeXuat { get; set; }
        public TrangThaiDuyetEnum TrangThai { get; set; }
        public string LyDo { get; set; }
    }

    public class TaoDeXuatHoSoDto
    {
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public string Cap { get; set; }
        public string NguoiGui { get; set; }
        public List<IFormFile> TapTinDinhKem { get; set; }
    }

    public enum TrangThaiDuyetEnum
    {
        ChoDuyet = 0,
        DaDuyet = 1,
        TuChoi = 2
    }

    public class VaiTroVoiMaDTO
    {
        public string MaVaiTro { get; set; }
        public string TenVaiTro { get; set; }
    }
    public class ThemLoaiThongBao
    {
        public string TenLoaiThongBao { get; set; }
    }
    public class CapNhatLoaiThongBao
    {
        public string MaLoaiThongBao { get; set; }
        public string TenLoaiThongBao { get; set; }
    }
    public class NguoiDung_Dto
    {
        public string MaNguoiDung { get; set; }
        public string HoTen { get; set; }
        public string Email { get; set; }
        public string SoDienThoai { get; set; }
        public DateOnly NgaySinh { get; set; }
        public string GioiTinh { get; set; }
        public string CCCD { get; set; }
        public string MaDonVi { get; set; }
        public string TenDonVi { get; set; }
        public string MaBoMon { get; set; }
        public string TenBoMon { get; set; }
        public string MaVaiTro { get; set; }
        public string TenVaiTro { get; set; }
        public bool TrangThaiTaiKhoan { get; set; }
    }
    public class ChiTietThuDto
    {
        public string MaNguoiNhan { get; set; }
        public bool TrangThaiDoc { get; set; }
        public bool TrangThaiXoa { get; set; }
        public DateTime? NgayXem { get; set; }
        public DateTime? NgayXoa { get; set; }
        public TimeSpan? GioXoa { get; set; }
    }

    public class TapTinDinhKemDto
    {
        public int MaTapTin { get; set; }
        public string TenTapTin { get; set; }
        public string DuongDan { get; set; }
    }

    public class ThuDaXoaDto
    {
        public string MaThu { get; set; }
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public DateTime NgayGui { get; set; }
        public TimeSpan GioGui { get; set; }
        public string Loai { get; set; }
        public DateTime? NgayXoa { get; set; }
        public TimeSpan? GioXoa { get; set; }
        public List<ChiTietThuDto> ChiTietThu { get; set; }
        public List<TapTinDinhKemDto> TapTinDinhKem { get; set; }
    }

    public class NguoiDungUpdate_DTO
    {
        public string HoTen { get; set; }
        public string SoDienThoai { get; set; }
        public string Email { get; set; }
        public string NgaySinh { get; set; }
        public string CCCD { get; set; }
        public string GioiTinh { get; set; }
    }

    public class PaginatedResult<T>
    {
        public List<T> Items { get; set; }
        public int TotalItems { get; set; }
        public int Page { get; set; }
        public int PageSize { get; set; }
        public int TotalPages => (int)Math.Ceiling((double)TotalItems / PageSize);
    }

    public class ClassificationResponse
    {
        public string Label { get; set; }
    }

    public class ThongBaoFormData
    {
        [Required]
        public string TieuDe { get; set; }

        public string? NoiDung { get; set; }

        public IFormFile? File { get; set; }

        [Required]
        public string MaNguoiGui { get; set; }
    }

    public class CapNhatThongBaoDto
    {
        public int MaThongBao { get; set; }
        public string TieuDe { get; set; }
        public string NoiDung { get; set; }
        public string LoaiThongBao { get; set; }
        public string MaNguoiChinhSua { get; set; }
    }

    public class RestoreRequest
    {
        public string FileName { get; set; }  // Dùng cho Restore
        public string MaNguoiDung { get; set; }  // Truyền từ frontend
    }

    public class BackupRequest
    {
        public string MaNguoiDung { get; set; }  // Truyền từ frontend
    }

    public class BackupRestoreHistoryDto
    {
        public int Id { get; set; }
        public string FileName { get; set; }
        public DateTime ThoiGian { get; set; }
        public string LoaiThaoTac { get; set; }
        public bool IsAuto { get; set; }
        public string MaNguoiDung { get; set; }
        public string TenNguoiDung { get; set; }
    }
    public class PagedResult<T>
    {
        public int PageNumber { get; set; }
        public int PageSize { get; set; }
        public int TotalRecords { get; set; }
        public List<T> Data { get; set; }
    }


}