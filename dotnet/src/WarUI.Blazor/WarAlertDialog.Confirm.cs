using System.Text.Json;

namespace WarUI.Blazor.Generated;

public partial class WarAlertDialog
{
    private TaskCompletionSource<bool>? answer;

    /// <summary>Opens the dialog; true when confirmed, false when dismissed or disposed.</summary>
    public async Task<bool> ConfirmAsync()
    {
        if (answer is { } pending) return await pending.Task;
        var current = answer = new(TaskCreationOptions.RunContinuationsAsynchronously);
        Open = true;
        await OpenChanged.InvokeAsync(true);
        StateHasChanged();
        return await current.Task;
    }

    partial void OnOpenReported(JsonElement detail)
    {
        if (Open == true) return;
        Answer(detail.TryGetProperty("reason", out var reason) && reason.GetString() == "confirm");
    }

    private void Answer(bool confirmed)
    {
        var pending = answer;
        answer = null;
        pending?.TrySetResult(confirmed);
    }
}
