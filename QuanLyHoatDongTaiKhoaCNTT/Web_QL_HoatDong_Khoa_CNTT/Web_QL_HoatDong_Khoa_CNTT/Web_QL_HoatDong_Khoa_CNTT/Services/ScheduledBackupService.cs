namespace Web_QL_HoatDong_Khoa_CNTT.Services
{
    public class ScheduledBackupService : BackgroundService
    {

        private readonly IServiceProvider _provider;

        public ScheduledBackupService(IServiceProvider provider)
        {
            _provider = provider;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                var now = DateTime.Now;

                if (now.Day == 1 && now.Month % 2 == 0) // Tháng chẵn, ngày 1
                {
                    using var scope = _provider.CreateScope();
                    var dbService = scope.ServiceProvider.GetRequiredService<DatabaseService>();

                    await dbService.BackupDatabaseAsync();

                    await Task.Delay(TimeSpan.FromDays(1), stoppingToken); // Delay 1 ngày để tránh backup lại
                }

                await Task.Delay(TimeSpan.FromHours(1), stoppingToken); // Kiểm tra mỗi giờ
            }
        }
    }
}
