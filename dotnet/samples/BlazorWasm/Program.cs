using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using WarUI.Samples;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<WasmRoot>("#sample");
await builder.Build().RunAsync();
