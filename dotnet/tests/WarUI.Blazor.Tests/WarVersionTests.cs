using Bunit;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class WarVersionTests
{
    [Fact]
    public void RendersLibraryVersion()
    {
        using var context = new BunitContext();
        var component = context.Render<WarVersion>();

        component.MarkupMatches("<span>0.0.0</span>");
    }
}
