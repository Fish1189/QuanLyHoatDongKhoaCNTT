using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;
using Web_QL_HoatDong_Khoa_CNTT.Models;

namespace Web_QL_HoatDong_Khoa_CNTT.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        // DbSets for all entities
        public DbSet<VaiTro> VaiTro { get; set; }
        public DbSet<BoMon> BoMon { get; set; }
        public DbSet<DonViToChuc> DonViToChuc { get; set; }
        public DbSet<NguoiDung> NguoiDung { get; set; }
        public DbSet<CongViec> CongViec { get; set; }
        public DbSet<CongViecNguoiDung> CongViecNguoiDung { get; set; }
        public DbSet<ChiTietCongViec> ChiTietCongViec { get; set; }
        public DbSet<ThongBao> ThongBao { get; set; }
        public DbSet<LoaiThongBao> LoaiThongBao { get; set; }
        public DbSet<ChiTietThongBao> ChiTietThongBao { get; set; }
        public DbSet<LichCongTac> LichCongTac { get; set; }
        public DbSet<ChiTietLichCongTac> ChiTietLichCongTac { get; set; }
        public DbSet<Thu> Thu { get; set; }
        public DbSet<ChiTietThu> ChiTietThu { get; set; }
        public DbSet<TapTinDinhKem> TapTinDinhKem { get; set; }

        public DbSet<DeXuatCongViec> DeXuatCongViec { get; set; }
        public DbSet<ChiTietDeXuatCongViec> ChiTietDeXuatCongViec { get; set; }
        public DbSet<NhomThucHien> NhomThucHien { get; set; }
        public DbSet<ChiTietNhomThucHien> ChiTietNhomThucHien { get; set; }
        public DbSet<DeXuatHoSo> DeXuatHoSo { get; set; }
        public DbSet<ChiTietDeXuatHoSo> ChiTietDeXuatHoSo { get; set; }
        public DbSet<HoSoDinhKem> HoSoDinhKem { get; set; }
        public DbSet<ThongBaoHanhChinh> ThongBaoHanhChinh { get; set; }
        public DbSet<LichSuBackupRestore> LichSuBackupRestore { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // DateOnly conversion for SQL Server
            var dateOnlyConverter = new ValueConverter<DateOnly?, DateTime?>(
                v => v.HasValue ? v.Value.ToDateTime(TimeOnly.MinValue) : null,
                v => v.HasValue ? DateOnly.FromDateTime(v.Value) : null);

            // Configure primary keys
            modelBuilder.Entity<VaiTro>().HasKey(v => v.MaVaiTro);
            modelBuilder.Entity<BoMon>().HasKey(b => b.MaBoMon);
            modelBuilder.Entity<DonViToChuc>().HasKey(d => d.MaDonVi);
            modelBuilder.Entity<NguoiDung>().HasKey(n => n.MaNguoiDung);
            modelBuilder.Entity<CongViec>().HasKey(c => c.MaCongViec);
            modelBuilder.Entity<CongViecNguoiDung>().HasKey(c => new { c.MaCongViec, c.MaNguoiDung });
            modelBuilder.Entity<ChiTietCongViec>().HasKey(c => c.MaChiTietCongViec);
            modelBuilder.Entity<ThongBao>().HasKey(t => t.MaThongBao);
            modelBuilder.Entity<LoaiThongBao>().HasKey(l => l.MaLoaiThongBao);
            modelBuilder.Entity<ChiTietThongBao>().HasKey(ct => new { ct.MaThongBao, ct.MaNguoiDung });
            modelBuilder.Entity<LichCongTac>().HasKey(l => l.MaLichCongTac);
            modelBuilder.Entity<ChiTietLichCongTac>().HasKey(c => new { c.MaLichCongTac, c.MaNguoiDung });


            // Configure relationships for NguoiDung
            modelBuilder.Entity<NguoiDung>()
                .HasOne(n => n.VaiTro)
                .WithMany()
                .HasForeignKey(n => n.MaVaiTro)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<NguoiDung>()
                .HasOne(n => n.DonViToChuc)
                .WithMany()
                .HasForeignKey(n => n.MaDonVi)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<NguoiDung>()
                .HasOne(n => n.BoMon)
                .WithMany()
                .HasForeignKey(n => n.MaBoMon)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure relationships for CongViec
            modelBuilder.Entity<CongViec>()
                .HasOne(c => c.NguoiGiaoND)
                .WithMany()
                .HasForeignKey(c => c.NguoiGiao)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<CongViec>()
                .HasOne(c => c.BoMon)
                .WithMany()
                .HasForeignKey(c => c.MaBoMon)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure relationships for CongViecNguoiDung
            modelBuilder.Entity<CongViecNguoiDung>()
                .HasOne(c => c.CongViec)
                .WithMany(cv => cv.CongViecNguoiDungs)
                .HasForeignKey(c => c.MaCongViec)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<CongViecNguoiDung>()
                .HasOne(c => c.NguoiDung)
                .WithMany(n => n.CongViecNguoiDungs)
                .HasForeignKey(c => c.MaNguoiDung)
                .OnDelete(DeleteBehavior.NoAction);

            // Configure relationship for ChiTietCongViec
            modelBuilder.Entity<ChiTietCongViec>()
                .HasOne(c => c.CongViec)
                .WithMany(cv => cv.ChiTietCongViecs)
                .HasForeignKey(c => c.MaCongViec)
                .OnDelete(DeleteBehavior.Cascade);

            // Configure relationships for ThongBao
            modelBuilder.Entity<ThongBao>()
                .HasOne(t => t.LoaiThongBao)
                .WithMany(l => l.ThongBaos)
                .HasForeignKey(t => t.MaLoaiThongBao)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ThongBao>()
                .HasOne(t => t.NguoiGuiNavigation)
                .WithMany()
                .HasForeignKey(t => t.NguoiGui)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ThongBao>()
                .Property(t => t.TaiLieu)
                .IsRequired(false);

            // Configure relationships for ChiTietThongBao
            modelBuilder.Entity<ChiTietThongBao>()
                .HasOne(ct => ct.ThongBao)
                .WithMany(tb => tb.ChiTietThongBaos)
                .HasForeignKey(ct => ct.MaThongBao)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ChiTietThongBao>()
                .HasOne(ct => ct.NguoiDung)
                .WithMany(nd => nd.ChiTietThongBaos)
                .HasForeignKey(ct => ct.MaNguoiDung)
                .OnDelete(DeleteBehavior.NoAction);

            modelBuilder.Entity<ChiTietThongBao>()
                .Property(c => c.ThoiGianXem)
                .IsRequired(false);

            // Configure relationships for LichCongTac
            modelBuilder.Entity<LichCongTac>()
                .HasOne(l => l.NguoiGiao)
                .WithMany(n => n.LichCongTacsGiao)
                .HasForeignKey(l => l.MaNguoiGiao)
                .OnDelete(DeleteBehavior.Restrict);

            // Configure relationships for ChiTietLichCongTac
            modelBuilder.Entity<ChiTietLichCongTac>()
                .HasOne(c => c.LichCongTac)
                .WithMany(l => l.ChiTietLichCongTacs)
                .HasForeignKey(c => c.MaLichCongTac)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<ChiTietLichCongTac>()
                .HasOne(c => c.NguoiDung)
                .WithMany()
                .HasForeignKey(c => c.MaNguoiDung)
                .OnDelete(DeleteBehavior.NoAction);

            // Configure DateOnly mappings
            modelBuilder.Entity<NguoiDung>()
                .Property(n => n.NgaySinh)
                .HasConversion(dateOnlyConverter)
                .HasColumnType("date");

            modelBuilder.Entity<CongViec>()
                .Property(c => c.NgayGiao)
                .HasConversion(dateOnlyConverter)
                .HasColumnType("date");

            modelBuilder.Entity<CongViecNguoiDung>()
                .Property(c => c.NgayHetHan)
                .HasConversion(dateOnlyConverter)
                .HasColumnType("date");

            // Khóa chính phức hợp
            modelBuilder.Entity<ChiTietThu>()
                .HasKey(c => new { c.MaThu, c.MaNguoiNhan });

            // Thiết lập quan hệ Thu - ChiTietThu
            modelBuilder.Entity<ChiTietThu>()
                .HasOne(c => c.Thu)
                .WithMany(t => t.ChiTietThu)
                .HasForeignKey(c => c.MaThu);

            // Thiết lập quan hệ ChiTietThu - NguoiDung
            modelBuilder.Entity<ChiTietThu>()
                .HasOne(c => c.NguoiNhan)
                .WithMany()
                .HasForeignKey(c => c.MaNguoiNhan);

            // Thiết lập quan hệ TapTinDinhKem
            modelBuilder.Entity<TapTinDinhKem>()
                .HasOne(t => t.Thu)
                .WithMany(t => t.TapTinDinhKem)
                .HasForeignKey(t => t.MaThu);
        }
    }
}