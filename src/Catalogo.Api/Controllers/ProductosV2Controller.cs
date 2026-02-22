using Asp.Versioning;
using Catalogo.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace Catalogo.Api.Controllers;

/// <summary>
/// V2 agrega el campo Categoria y permite filtrar por ella.
/// Demuestra como evolucionar una API sin romper clientes de v1.
/// </summary>
[ApiVersion(2.0)]
[ApiController]
[Route("api/v{version:apiVersion}/productos")]
public class ProductosV2Controller : ControllerBase
{
    [HttpGet]
    public IActionResult Listar([FromQuery] string? categoria = null)
    {
        var query = ProductosV1Controller.Productos.Values.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(categoria))
            query = query.Where(p => p.Categoria.Equals(categoria, StringComparison.OrdinalIgnoreCase));

        var productos = query
            .Select(p => new { p.Id, p.Nombre, p.Precio, p.Categoria })
            .ToList();
        return Ok(productos);
    }

    [HttpGet("{id:int}")]
    public IActionResult ObtenerPorId(int id)
    {
        if (!ProductosV1Controller.Productos.TryGetValue(id, out var producto))
            return NotFound(new { mensaje = "Producto no encontrado." });

        return Ok(new { producto.Id, producto.Nombre, producto.Precio, producto.Categoria });
    }

    [HttpPost]
    public IActionResult Crear([FromBody] ProductoCrearRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Categoria))
            return BadRequest(new { mensaje = "Categoria es requerida en v2." });

        var id = Interlocked.Increment(ref _nextId);
        var producto = new Producto
        {
            Id = id,
            Nombre = request.Nombre,
            Precio = request.Precio,
            Categoria = request.Categoria
        };

        ProductosV1Controller.Productos[id] = producto;
        return CreatedAtAction(nameof(ObtenerPorId), new { id, version = "2.0" }, new { producto.Id, producto.Nombre, producto.Precio, producto.Categoria });
    }

    private static int _nextId = 100; // Rango separado para v2

    [HttpDelete("{id:int}")]
    public IActionResult Eliminar(int id)
    {
        if (!ProductosV1Controller.Productos.TryRemove(id, out _))
            return NotFound(new { mensaje = "Producto no encontrado." });

        return NoContent();
    }
}
