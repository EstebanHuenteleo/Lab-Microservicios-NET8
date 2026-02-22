using Asp.Versioning;
using Catalogo.Api.Models;
using Microsoft.AspNetCore.Mvc;

namespace Catalogo.Api.Controllers;

[ApiVersion(1.0)]
[ApiController]
[Route("api/v{version:apiVersion}/productos")]
public class ProductosV1Controller : ControllerBase
{
    private static int _nextId = 4;

    // Datos in-memory compartidos entre v1 y v2
    internal static readonly System.Collections.Concurrent.ConcurrentDictionary<int, Producto> Productos = new(
        new Dictionary<int, Producto>
        {
            [1] = new() { Id = 1, Nombre = "Laptop HP", Precio = 899990, Categoria = "Tecnologia" },
            [2] = new() { Id = 2, Nombre = "Mouse Logitech", Precio = 29990, Categoria = "Tecnologia" },
            [3] = new() { Id = 3, Nombre = "Escritorio Ajustable", Precio = 199990, Categoria = "Muebles" }
        });

    [HttpGet]
    public IActionResult Listar()
    {
        var productos = Productos.Values
            .Select(p => new { p.Id, p.Nombre, p.Precio })
            .ToList();
        return Ok(productos);
    }

    [HttpGet("{id:int}")]
    public IActionResult ObtenerPorId(int id)
    {
        if (!Productos.TryGetValue(id, out var producto))
            return NotFound(new { mensaje = "Producto no encontrado." });

        return Ok(new { producto.Id, producto.Nombre, producto.Precio });
    }

    [HttpPost]
    public IActionResult Crear([FromBody] ProductoCrearRequest request)
    {
        var id = Interlocked.Increment(ref _nextId);
        var producto = new Producto
        {
            Id = id,
            Nombre = request.Nombre,
            Precio = request.Precio,
            Categoria = request.Categoria
        };

        Productos[id] = producto;
        return CreatedAtAction(nameof(ObtenerPorId), new { id, version = "1.0" }, new { producto.Id, producto.Nombre, producto.Precio });
    }

    [HttpDelete("{id:int}")]
    public IActionResult Eliminar(int id)
    {
        if (!Productos.TryRemove(id, out _))
            return NotFound(new { mensaje = "Producto no encontrado." });

        return NoContent();
    }
}
