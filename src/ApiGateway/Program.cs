var builder = WebApplication.CreateBuilder(args);

// --- YARP Reverse Proxy ---
builder.Services.AddReverseProxy()
    .LoadFromConfig(builder.Configuration.GetSection("ReverseProxy"));

// --- Health Checks del Gateway ---
builder.Services.AddHealthChecks()
    .AddUrlGroup(new Uri("http://localhost:5010/health"), name: "catalogo-api", tags: ["microservicio"])
    .AddUrlGroup(new Uri("http://localhost:5020/health"), name: "pedidos-api", tags: ["microservicio"]);

var app = builder.Build();

// --- Static Files (Dashboard) ---
app.UseDefaultFiles();
app.UseStaticFiles();

// --- Health check del gateway (verifica que los microservicios esten vivos) ---
app.MapHealthChecks("/health");

// --- YARP: mapear las rutas del reverse proxy ---
app.MapReverseProxy();

app.Run();
