namespace WarUI.Blazor;

/// <summary>
/// Coalesces text deltas so that the sink (a JS interop call) runs at most once per frame
/// (CHAT-A13-F05). A burst of <see cref="Add"/> calls inside one frame becomes a single flush.
/// </summary>
public sealed class WarChatDeltaBatcher
{
    /// <summary>One animation frame at 60 Hz.</summary>
    public static readonly TimeSpan Frame = TimeSpan.FromMilliseconds(16);

    private readonly Func<string, Task> sink;
    private readonly TimeSpan frame;
    private readonly Func<TimeSpan, Task> delay;
    private readonly object gate = new();
    private readonly System.Text.StringBuilder buffer = new();
    private Task? scheduled;

    /// <param name="sink">Receives the batched text.</param>
    /// <param name="frame">Minimum time between two sink calls; defaults to <see cref="Frame"/>.</param>
    /// <param name="delay">Wait function, replaceable in tests.</param>
    public WarChatDeltaBatcher(Func<string, Task> sink, TimeSpan? frame = null, Func<TimeSpan, Task>? delay = null)
    {
        this.sink = sink;
        this.frame = frame ?? Frame;
        this.delay = delay ?? Task.Delay;
    }

    /// <summary>Number of times the sink was called.</summary>
    public int Flushes { get; private set; }

    /// <summary>Buffers a delta; the first one of a frame schedules the flush.</summary>
    public void Add(string delta)
    {
        if (string.IsNullOrEmpty(delta)) return;
        lock (gate)
        {
            buffer.Append(delta);
            scheduled ??= Task.Run(async () =>
            {
                await delay(frame).ConfigureAwait(false);
                await FlushAsync().ConfigureAwait(false);
            });
        }
    }

    /// <summary>Sends what is buffered now (used before a message ends).</summary>
    public async Task FlushAsync()
    {
        string text;
        lock (gate)
        {
            scheduled = null;
            text = buffer.ToString();
            buffer.Clear();
        }
        if (text.Length == 0) return;
        Flushes++;
        await sink(text).ConfigureAwait(false);
    }

    /// <summary>Waits for a scheduled flush, then flushes the rest.</summary>
    public async Task CompleteAsync()
    {
        Task? pending;
        lock (gate) pending = scheduled;
        if (pending is not null) await pending.ConfigureAwait(false);
        await FlushAsync().ConfigureAwait(false);
    }
}
