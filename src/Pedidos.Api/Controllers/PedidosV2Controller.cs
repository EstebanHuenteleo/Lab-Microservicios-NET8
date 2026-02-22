using Asp.Versioning;
using Microsoft.AspNetCore.Mvc;
using Pedidos.Api.Models;

namespace Pedidos.Api.Controllers;

/// <summary>
/// V2 agrega el campo Estado y permite cambiar el estado de un pedido.
/// Demuestra evolucion de API: nuevos campos y endpoints sin romper v1.
/// </summary>
[ApiVersion(2.0)]
[ApiController]
[Route("api/v{version:apiVersion}/pedidos")]
public class PedidosV2Controller : ControllerBase
{
    private readonly HttpClient _catalogoClient;

    private static readonly string[] EstadosValidos = ["Pendiente", "Confirmado", "Enviado", "Completado", "Cancelado"];

    public PedidosV2Controller(IHttpClientFactory httpClientFactory)
    {
        _catalogoClient = httpClientFactory.CreateClient("CatalogoApi");
    }

    [HttpGet]
    public IActionResult Listar([FromQuery] string? estado = null)
    {
        var query = PedidosV1Controller.Pedidos.Values.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(estado))
            query = query.Where(p => p.Estado.Equals(estado, StringComparison.OrdinalIgnoreCase));

        var pedidos = query
            .Select(p => new { p.Id, p.IdProducto, p.NombreProducto, p.Cantidad, p.FechaCreacion, p.Estado })
            .OrderByDescending(p => p.FechaCreacion)
            .ToList();
        return Ok(pedidos);
    }

    [HttpGet("{id:int}")]
    public IActionResult ObtenerPorId(int id)
    {
        if (!PedidosV1Controller.Pedidos.TryGetValue(id, out var pedido))
            return NotFound(new { mensaje = "Pedido no encontrado." });

        return Ok(new { pedido.Id, pedido.IdProducto, pedido.NombreProducto, pedido.Cantidad, pedido.FechaCreacion, pedido.Estado });
    }

    [HttpPost]
    public async Task<IActionResult> Crear([FromBody] PedidoCrearRequest request)
    {
        var response = await _catalogoClient.GetAsync($"/api/v2/productos/{request.IdProducto}");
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

        PedidosV1Controller.Pedidos[id] = pedido;
        return CreatedAtAction(nameof(ObtenerPorId), new { id, version = "2.0" },
            new { pedido.Id, pedido.IdProducto, pedido.NombreProducto, pedido.Cantidad, pedido.FechaCreacion, pedido.Estado });
    }

    private static int _nextId = 100;

    /// <summary>
    /// Cambiar estado de un pedido (solo en v2).
    /// Estados validos: Pendiente, Confirmado, Enviado, Completado, Cancelado
    /// </summary>
    [HttpPut("{id:int}/estado")]
    public IActionResult CambiarEstado(int id, [FromBody] PedidoCambiarEstadoRequest request)
    {
        if (!PedidosV1Controller.Pedidos.TryGetValue(id, out var pedido))
            return NotFound(new { mensaje = "Pedido no encontrado." });

        if (!EstadosValidos.Contains(request.Estado, StringComparer.OrdinalIgnoreCase))
            return BadRequest(new { mensaje = $"Estado invalido. Valores permitidos: {string.Join(", ", EstadosValidos)}" });

        pedido.Estado = request.Estado;
        return Ok(new { pedido.Id, pedido.Estado, mensaje = "Estado actualizado." });
    }

    private record ProductoResponse(int Id, string Nombre, decimal Precio, string Categoria);
}
