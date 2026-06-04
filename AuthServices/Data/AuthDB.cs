using Microsoft.EntityFrameworkCore;

namespace AuthServices.Data
{
    public class AuthDB:DbContext
    {
        public AuthDB(DbContextOptions<AuthDB> options) : base(options)
        {
        }
    }
}
