using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Web_QL_HoatDong_Khoa_CNTT.DTOs;

namespace Web_QL_HoatDong_Khoa_CNTT.Models
{
    public class VaiTro
    {
        [Key]
        [StringLength(50)]
        public string MaVaiTro { get; set; }

        [Required]
        [StringLength(255)]
        public string TenVaiTro { get; set; }
    }

    public class BoMon
    {
        [Key]
        [StringLength(50)]
        public string MaBoMon { get; set; }

        [Required]
        [StringLength(255)]
        public string TenBoMon { get; set; }
    }

    public class DonViToChuc
    {
        [Key]
        [StringLength(10)]
        public string MaDonVi { get; set; }

        [Required]
        [StringLength(255)]
        public string TenDonVi { get; set; }
    }

    public class NguoiDung
    {
        [Key]
        [StringLength(50)]
        public string MaNguoiDung { get; set; }

        [Required]
        [StringLength(255)]
        public string HoTen { get; set; }

        [Required]
        [StringLength(20)]
        public string SoDienThoai { get; set; }

        [Required]
        [StringLength(100)]
        public string Email { get; set; }

        [Required]
        [Column(TypeName = "date")]
        public DateOnly NgaySinh { get; set; }

        [Required]
        [StringLength(20)]
        public string CCCD { get; set; }

        [StringLength(10)]
        public string MaDonVi { get; set; }

        [StringLength(50)]
        public string MaBoMon { get; set; }

        [Required]
        [StringLength(100)]
        public string MatKhau { get; set; }

        [Required]
        public bool TrangThaiTaiKhoan { get; set; }

        [Required]
        [StringLength(50)]
        public string MaVaiTro { get; set; }

        [Required]
        [StringLength(10)]
        public string GioiTinh { get; set; }

        [ForeignKey("MaVaiTro")]
        public virtual VaiTro VaiTro { get; set; }

        [ForeignKey("MaDonVi")]
        public virtual DonViToChuc DonViToChuc { get; set; }

        [ForeignKey("MaBoMon")]
        public virtual BoMon BoMon { get; set; }

        public virtual List<CongViecNguoiDung> CongViecNguoiDungs { get; set; } = new();

        public virtual ICollection<ChiTietThongBao> ChiTietThongBaos { get; set; } = new List<ChiTietThongBao>();

        public virtual ICollection<LichCongTac> LichCongTacsGiao { get; set; } = new List<LichCongTac>();
    }

    public class CongViec
    {
        [Key]
        [StringLength(50)]
        public string MaCongViec { get; set; }

        [Required]
        [StringLength(255)]
        public string TieuDe { get; set; }

        [Required]
        public string MoTa { get; set; }

        [Required]
        [Column(TypeName = "date")]
        public DateOnly NgayGiao { get; set; }

        [Required]
        [StringLength(50)]
        public string NguoiGiao { get; set; }

        [StringLength(50)]
        public string MaBoMon { get; set; }

        [ForeignKey("MaBoMon")]
        public BoMon BoMon { get; set; }

        [ForeignKey("NguoiGiao")]
        public NguoiDung NguoiGiaoND { get; set; }

        public List<CongViecNguoiDung> CongViecNguoiDungs { get; set; } = new();

        public List<ChiTietCongViec> ChiTietCongViecs { get; set; } = new();
    }

    public class CongViecNguoiDung
    {
        [Key]
        [Column(Order = 1)]
        [StringLength(50)]
        public string MaCongViec { get; set; }

        [Key]
        [Column(Order = 2)]
        [StringLength(50)]
        public string MaNguoiDung { get; set; }

        [Column(TypeName = "date")]
        public DateOnly? NgayHetHan { get; set; }

        [ForeignKey("MaCongViec")]
        public CongViec CongViec { get; set; }

        [ForeignKey("MaNguoiDung")]
        public NguoiDung NguoiDung { get; set; }
    }

    public class ChiTietCongViec
    {
        [Key]
        [StringLength(50)]
        public string MaChiTietCongViec { get; set; }

        [Required]
        public bool TrangThai { get; set; }

        public string TienDo { get; set; }

        [Required]
        public int PhanTramHoanThanh { get; set; }

        [StringLength(255)]
        public string DuongDanFile { get; set; }

        [StringLength(100)]
        public string GiaiDoan { get; set; }

        [Required]
        [StringLength(50)]
        public string MaCongViec { get; set; }

        [ForeignKey("MaCongViec")]
        public CongViec CongViec { get; set; }
    }

    public class ThongBao
    {
        [Key]
        public string MaThongBao { get; set; }

        [Required]
        [ForeignKey("LoaiThongBao")]
        public string MaLoaiThongBao { get; set; }

        [Required]
        [StringLength(200)]
        public string TieuDe { get; set; }

        public string? TaiLieu { get; set; }

        public string NoiDung { get; set; }

        public DateTime NgayGui { get; set; }

        [ForeignKey("NguoiGuiNavigation")]
        public string NguoiGui { get; set; }

        public virtual LoaiThongBao LoaiThongBao { get; set; }

        public virtual NguoiDung NguoiGuiNavigation { get; set; }

        public virtual ICollection<ChiTietThongBao> ChiTietThongBaos { get; set; } = new List<ChiTietThongBao>();
    }

    public class LoaiThongBao
    {
        [Key]
        public string MaLoaiThongBao { get; set; }

        [Required]
        [StringLength(100)]
        public string TenLoaiThongBao { get; set; }

        public virtual ICollection<ThongBao> ThongBaos { get; set; } = new List<ThongBao>();
    }

    public class ChiTietThongBao
    {
        [ForeignKey("ThongBao")]
        public string MaThongBao { get; set; }

        [ForeignKey("NguoiDung")]
        public string MaNguoiDung { get; set; }

        public DateTime? ThoiGianXem { get; set; }

        public bool TrangThaiXem { get; set; }

        public virtual ThongBao ThongBao { get; set; }

        public virtual NguoiDung NguoiDung { get; set; }
    }

    public class LichCongTac
    {
        [Key]
        public string MaLichCongTac { get; set; }

        [Required]
        public string TieuDe { get; set; }

        [Required]
        public string NoiDung { get; set; }

        [Required]
        public DateTime ThoiGian { get; set; }

        [Required]
        public string DiaDiem { get; set; }

        [Required]
        public string MaNguoiGiao { get; set; }

        public string? TaiLieu { get; set; }

        [ForeignKey("MaNguoiGiao")]
        public NguoiDung NguoiGiao { get; set; }

        public virtual ICollection<ChiTietLichCongTac> ChiTietLichCongTacs { get; set; } = new List<ChiTietLichCongTac>();
    }

    public class ChiTietLichCongTac
    {
        [Key]
        [Column(Order = 1)]
        public string MaLichCongTac { get; set; }

        [Key]
        [Column(Order = 2)]
        public string MaNguoiDung { get; set; }

        [Required]
        public bool TrangThai { get; set; }

        [ForeignKey("MaLichCongTac")]
        public LichCongTac LichCongTac { get; set; }

        [ForeignKey("MaNguoiDung")]
        public NguoiDung NguoiDung { get; set; }
    }

    public class Thu
    {
        [Key]
        [StringLength(50)]
        public string MaThu { get; set; }

        [Required]
        [Column(TypeName = "date")]
        public DateTime NgayGui { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan GioGui { get; set; }

        [Required]
        [StringLength(255)]
        public string TieuDe { get; set; }

        [Required]
        public string NoiDung { get; set; }

        [Required]
        [StringLength(50)]
        public string MaNguoiGui { get; set; }

        [Required]
        [StringLength(50)]
        public string TrangThai { get; set; }

        [Column(TypeName = "date")]
        public DateTime? NgayXoa { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan? GioXoa { get; set; }


        [ForeignKey("MaNguoiGui")]
        public NguoiDung NguoiGui { get; set; }

        public ICollection<ChiTietThu> ChiTietThu { get; set; }
        public ICollection<TapTinDinhKem> TapTinDinhKem { get; set; }
    }


    public class ChiTietThu
    {
        [StringLength(50)]
        public string MaThu { get; set; }

        [StringLength(50)]
        public string MaNguoiNhan { get; set; }

        [Column(TypeName = "date")]
        public DateTime? NgayXem { get; set; }

        [Required]
        public bool TrangThaiXoa { get; set; }

        [Required]
        public bool TrangThaiDoc { get; set; } = false;

        [Column(TypeName = "date")]
        public DateTime? NgayXoa { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan? GioXoa { get; set; }


        [ForeignKey("MaThu")]
        public Thu Thu { get; set; }

        [ForeignKey("MaNguoiNhan")]
        public NguoiDung NguoiNhan { get; set; }
    }



    public class TapTinDinhKem
    {
        [Key]
        public int MaTapTin { get; set; }

        [Required]
        [StringLength(50)]
        public string MaThu { get; set; }

        [Required]
        [StringLength(255)]
        public string TenTapTin { get; set; }

        [Required]
        [StringLength(500)]
        public string DuongDan { get; set; }

        [ForeignKey("MaThu")]
        public Thu Thu { get; set; }
    }

    public class DeXuatCongViec
    {
        [Key]
        [StringLength(50)]
        public string MaDeXuatCongViec { get; set; }

        [Required]
        [StringLength(255)]
        public string TieuDe { get; set; }

        public string NoiDung { get; set; }

        [Column(TypeName = "date")]
        public DateTime NgayGui { get; set; }

        [StringLength(100)]
        public string Cap { get; set; }

        [Required]
        [StringLength(50)]
        public string NguoiGui { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan GioGui { get; set; }

        [ForeignKey("NguoiGui")]
        public NguoiDung NguoiGuiNavigation { get; set; }

        public ICollection<ChiTietDeXuatCongViec> ChiTietDeXuatCongViec { get; set; }
        public ICollection<NhomThucHien> NhomThucHien { get; set; }
    }

    public class ChiTietDeXuatCongViec
    {
        [Key]
        [StringLength(50)]
        public string MaChiTiet { get; set; }

        [Required]
        [StringLength(50)]
        public string MaDeXuatCongViec { get; set; }

        [Column(TypeName = "date")]
        public DateTime? NgayDuyet { get; set; }

        public TrangThaiDuyetEnum TrangThaiDuyet { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan? GioDuyet { get; set; }

        [StringLength(255)]
        public string LyDo { get; set; }


        [ForeignKey("MaDeXuatCongViec")]
        public DeXuatCongViec DeXuatCongViec { get; set; }
    }

    public class NhomThucHien
    {
        [Key]
        [StringLength(50)]
        public string MaNhom { get; set; }

        [Required]
        [StringLength(50)]
        public string TruongNhom { get; set; }

        [Required]
        [StringLength(50)]
        public string MaDeXuatCongViec { get; set; }

        [ForeignKey("TruongNhom")]
        public NguoiDung TruongNhomNavigation { get; set; }

        [ForeignKey("MaDeXuatCongViec")]
        public DeXuatCongViec DeXuatCongViec { get; set; }

        public ICollection<ChiTietNhomThucHien> ChiTietNhomThucHien { get; set; }
    }

    public class ChiTietNhomThucHien
    {
        [Key]
        [StringLength(50)]
        public string MaChiTietNhom { get; set; }

        [Required]
        [StringLength(50)]
        public string MaNhom { get; set; }

        [Required]
        [StringLength(50)]
        public string ThanhVienNhom { get; set; }

        [ForeignKey("MaNhom")]
        public NhomThucHien NhomThucHien { get; set; }

        [ForeignKey("ThanhVienNhom")]
        public NguoiDung ThanhVienNavigation { get; set; }
    }

    public class DeXuatHoSo
    {
        [Key]
        [StringLength(50)]
        public string MaDeXuatHoSo { get; set; }

        [Required]
        [StringLength(255)]
        public string TieuDe { get; set; }

        public string NoiDung { get; set; }

        [Column(TypeName = "date")]
        public DateTime NgayGui { get; set; }

        [StringLength(100)]
        public string Cap { get; set; }

        [Required]
        [StringLength(50)]
        public string NguoiGui { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan GioGui { get; set; }


        [ForeignKey("NguoiGui")]
        public NguoiDung NguoiGuiNavigation { get; set; }

        public ICollection<ChiTietDeXuatHoSo> ChiTietDeXuatHoSo { get; set; }
        public ICollection<HoSoDinhKem> HoSoDinhKems { get; set; }
    }

    public class ChiTietDeXuatHoSo
    {
        [Key]
        [StringLength(50)]
        public string MaChiTiet { get; set; }

        [Required]
        [StringLength(50)]
        public string MaDeXuatHoSo { get; set; }

        [Column(TypeName = "date")]
        public DateTime? NgayDuyet { get; set; }

        public TrangThaiDuyetEnum TrangThaiDuyet { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan? GioDuyet { get; set; }

        [StringLength(255)]
        public string LyDo { get; set; }

        [ForeignKey("MaDeXuatHoSo")]
        public DeXuatHoSo DeXuatHoSo { get; set; }
    }

    public class HoSoDinhKem
    {
        [Key]
        public int MaHoSo { get; set; }

        [Required]
        [StringLength(50)]
        public string MaDeXuatHoSo { get; set; }

        [Required]
        [StringLength(255)]
        public string TenTapTin { get; set; }

        [Required]
        [StringLength(500)]
        public string DuongDan { get; set; }

        [ForeignKey("MaDeXuatHoSo")]
        public DeXuatHoSo DeXuatHoSo { get; set; }
    }

    public class TapTinDto
    {
        public string TenTapTin { get; set; }
        public string DuongDan { get; set; }
    }

    public class ThongBaoHanhChinh
    {
        [Key]
        public int MaThongBao { get; set; }

        [Required]
        [StringLength(255)]
        public string TieuDe { get; set; }

        public string NoiDung { get; set; }

        [StringLength(255)]
        public string TenFile { get; set; }

        [StringLength(500)]
        public string DuongDan { get; set; }

        [Column(TypeName = "date")]
        public DateOnly? NgayThongBao { get; set; }

        [Column(TypeName = "time")]
        public TimeSpan? GioThongBao { get; set; }

        public bool? TrangThaiDoc { get; set; }

        [StringLength(100)]
        public string LoaiThongBao { get; set; }

        [Required]
        [StringLength(50)]
        public string MaNguoiGui { get; set; }

        [ForeignKey("MaNguoiGui")]
        public NguoiDung NguoiGui { get; set; }
    }

    public class LichSuBackupRestore
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(255)]
        public string FileName { get; set; }

        public DateTime ThoiGian { get; set; }

        [Required]
        [StringLength(20)] // "Backup" hoặc "Restore"
        public string LoaiThaoTac { get; set; }

        public bool IsAuto { get; set; }

        [StringLength(50)]
        public string? MaNguoiDung { get; set; }

        [ForeignKey("MaNguoiDung")]
        public NguoiDung NguoiDung { get; set; }
    }

}