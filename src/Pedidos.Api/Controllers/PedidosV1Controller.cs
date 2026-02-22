using System.Collections.Concurrent;
using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using Pedidos.Api.Models;

namespace Pedidos.Api.Controllers;

[ApiVersion(1.0)]
[ApiController]
[Route("api/v{version:apiVersion}/pedidos")]
public class PedidosV1Controller : ControllerBase
{
    private readonly HttpClient _catalogoClient;
    private static int _nextId = 4;

    // Datos in-memory compartidos entre v1 y v2
    internal static readonly ConcurrentDictionary<int, Pedido> Pedidos = new(
        new Dictionary<int, Pedido>
        {
            [1] = new() { Id = 1, IdProducto = 1, NombreProducto = "Laptop HP", Cantidad = 2, FechaCreacion = DateTime.Now.AddDays(-3), Estado = "Completado" },
            [2] = new() { Id = 2, IdProducto = 2, NombreProducto = "Mouse Logitech", Cantidad = 5, FechaCreacion = DateTime.Now.AddDays(-1), Estado = "Pendiente" },
            [3] = new() { Id = 3, IdProducto = 3, NombreProducto = "Escritorio Ajustable", Cantidad = 1, FechaCreacion = DateTime.Now, Estado = "Enviado" }
        });

    public PedidosV1Controller(IHttpClientFactory httpClientFactory)
    {
        _catalogoClient = httpClientFactory.CreateClient("CatalogoApi");
    }

    [HttpGet]
    public IActionResult Listar()
    {
        var pedidos = Pedidos.Values
            .Select(p => new { p.Id, p.IdProducto, p.NombreProducto, p.Cantidad, p.FechaCreacion })
            .OrderByDescending(p => p.FechaCreacion)
            .ToList();
        return Ok(pedidos);
    }

    [HttpGet("{id:int}")]
    public IActionResult ObtenerPorId(int id)
    {
        if (!Pedidos.TryGetValue(id, out var pedido))
            return NotFound(new { mensaje = "Pedido no encontrado." });

        return Ok(new { pedido.Id, pedido.IdProducto, pedido.NombreProducto, pedido.Cantidad, pedido.FechaCreacion });
    }

    [HttpPost]
    public async Task<IActionResult> Crear([FromBody] PedidoCrearRequest request)
    {
        // Comunicacion entre microservicios: validar que el producto existe en Catalogo.Api
        var response = await _catalogoClient.GetAsync($"/api/v1/productos/{request.IdProducto}");
        if (!response.IsSuccessStatusCode)
            return BadRequest(new { mensaje = $"Producto {request.IdProducto} no existe en el catalogo." });

        var productoData = await response.Content.ReadFromJsonAsync<ProductoResponse>();

        var id = Interlocked.Increment(ref _nextId);
        var pedido = new Pedido
        {
            Id = id,
            IdProducto = request.IdProducto,
            NombreProducto = productoData?.Nombre ?? "Desconocido",
            Cantidad = request.Cantidad,
            FechaCreacion = DateTime.Now,
            Estado = "Pendiente"
        };

        Pedidos[id] = pedido;
        return CreatedAtAction(nameof(ObtenerPorId), new { id, version = "1.0" },
            new { pedido.Id, pedido.IdProducto, pedido.NombreProducto, pedido.Cantidad, pedido.FechaCreacion });
    }

    // DTO interno para deserializar respuesta de Catalogo.Api
    private record ProductoResponse(int Id, string Nombre, decimal Precio);
}
