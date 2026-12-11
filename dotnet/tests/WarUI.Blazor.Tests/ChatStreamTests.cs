using WarUI.Blazor;
using Xunit;

namespace WarUI.Blazor.Tests;

public sealed class ChatStreamTests
{
    [Fact]
    public async Task BatchesABurstIntoOneInteropCallPerFrame()
    {
        var calls = new List<string>();
        var gate = new TaskCompletionSource();
        var batcher = new WarChatDeltaBatcher(text => { calls.Add(text); return Task.CompletedTask; }, delay: _ => gate.Task);

        for (var i = 0; i < 50; i++) batcher.Add("x");
        Assert.Empty(calls);

        gate.SetResult();
        await batcher.CompleteAsync();

        Assert.Single(calls);
        Assert.Equal(new string('x', 50), calls[0]);
        Assert.Equal(1, batcher.Flushes);
    }

    [Fact]
    public async Task FlushesTheRemainderBeforeTheMessageEnds()
    {
        var calls = new List<string>();
        var batcher = new WarChatDeltaBatcher(text => { calls.Add(text); return Task.CompletedTask; }, TimeSpan.FromMilliseconds(1));

        batcher.Add("a");
        await batcher.CompleteAsync();
        batcher.Add("b");
        await batcher.CompleteAsync();

        Assert.Equal(new[] { "a", "b" }, calls);
    }

    [Fact]
    public async Task IgnoresEmptyDeltas()
    {
        var calls = 0;
        var batcher = new WarChatDeltaBatcher(_ => { calls++; return Task.CompletedTask; });
        batcher.Add("");
        await batcher.CompleteAsync();
        Assert.Equal(0, calls);
    }
}
