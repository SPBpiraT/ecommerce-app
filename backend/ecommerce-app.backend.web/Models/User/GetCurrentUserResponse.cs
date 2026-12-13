namespace ecommerce_app.backend.web.Models.User
{
    public class GetCurrentUserResponse
    {
        public Guid UserId { get; set; }
        public string Username { get; set; }
        public string Role { get; set; }
        public string? AvatarUrl { get; set; }
    }
}
