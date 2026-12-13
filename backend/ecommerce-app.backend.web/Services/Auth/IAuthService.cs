using ecommerce_app.backend.web.Models.Auth;
using ecommerce_app.backend.web.Models.User;

namespace ecommerce_app.backend.web.Services.Auth
{
    public interface IAuthService
    {
        Task<UserModel> AuthenticateAsync(AuthRequest request, CancellationToken cancellationToken = default);
        Task<RegisterResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);
        Task ConfirmEmailAsync(string rawToken, CancellationToken cancellationToken = default);
    }
}
