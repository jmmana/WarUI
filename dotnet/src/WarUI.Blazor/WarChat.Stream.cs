using Microsoft.JSInterop;

namespace WarUI.Blazor.Generated;

public partial class WarChat
{
    /// <summary>
    /// Streams the deltas into a new assistant message. Deltas are batched so that interop calls
    /// do not exceed one per animation frame. Works in Server, WebAssembly and Auto render modes.
    /// Cancelling keeps the partial text and marks the message stopped; an exception marks it as an error.
    /// </summary>
    /// <returns>The id of the message.</returns>
    public async Task<string> StreamAsync(IAsyncEnumerable<string> deltas, CancellationToken cancellationToken = default)
    {
        if (module is null) throw new InvalidOperationException("WarChat is not rendered yet.");
        var id = await module.InvokeAsync<string>("call", element, "beginMessage", Array.Empty<object>());
        var batcher = new WarChatDeltaBatcher(text =>
            module.InvokeVoidAsync("call", element, "appendDelta", new object[] { id, text }).AsTask());
        try
        {
            await foreach (var delta in deltas.WithCancellation(cancellationToken))
                batcher.Add(delta);
            await batcher.CompleteAsync();
            await module.InvokeVoidAsync("call", element, "endMessage", new object[] { id });
        }
        catch (OperationCanceledException)
        {
            await batcher.CompleteAsync();
            await module.InvokeVoidAsync("call", element, "endMessage", new object[] { id, new { status = "stopped" } });
        }
        catch (Exception error)
        {
            await module.InvokeVoidAsync("call", element, "endMessage", new object[] { id, new { status = "error", error = error.Message } });
            throw;
        }
        return id;
    }
}
