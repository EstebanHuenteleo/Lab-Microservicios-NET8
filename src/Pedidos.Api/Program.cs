using Asp.Versioning;
using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;

var builder = WebApplication.CreateBuilder(args);

// --- Controllers ---
builder.Services.AddControllers();

// --- API Versioning ---
builder.Services.AddApiVersioning(options =>
{
    options.DefaultApiVersion = new ApiVersion(1.0);
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.ReportApiVersions = true;
})
.AddApiExplorer(options =>
{
    options.GroupNameFormat = "'v'VVV";
    options.SubstituteApiVersionInUrl = true;
});

// --- Swagger (configurado para mostrar TODAS las versiones de la API) ---
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    foreach (var description in new[] { "v1", "v2" })
    {
        options.SwaggerDoc(description, new Microsoft.OpenApi.Models.OpenApiInfo
        {
            Title = $"Pedidos API {description}",
            Version = description
        });
    }
});

// --- Health Checks ---
builder.Services.AddHealthChecks();

// --- HttpClient para comunicacion con Catalogo.Api ---
var catalogoUrl = builder.Configuration["Servicios:CatalogoApi"] ?? "http://localhost:5010";
builder.Services.AddHttpClient("CatalogoApi", client =>
{
    client.BaseAddress = new Uri(catalogoUrl);
    client.Timeout = TimeSpan.FromSeconds(10);
});

// --- OpenTelemetry ---
builder.Services.AddOpenTelemetry()
    .ConfigureResource(resource => resource
        .AddService(serviceName: "Pedidos.Api"))
    .WithTracing(tracing => tracing
        .AddAspNetCoreInstrumentation()
        .AddHttpClientInstrumentation() // Traza llamadas HTTP salientes a Catalogo.Api
        .AddConsoleExporter())
    .WithMetrics(metrics => metrics
        .AddAspNetCoreInstrumentation()
        .AddConsoleExporter());

var app = builder.Build();

// --- Middleware Pipeline ---
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(options =>
    {
        foreach (var description in app.DescribeApiVersions())
        {
            options.SwaggerEndpoint(
                $"/swagger/{description.GroupName}/swagger.json",
                $"Pedidos API {description.GroupName}");
        }
    });
}

app.MapControllers();
app.MapHealthChecks("/health");

app.Run();
