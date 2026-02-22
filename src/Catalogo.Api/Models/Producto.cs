namespace Catalogo.Api.Models;

public class Producto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = "";
    public decimal Precio { get; set; }
    public string Categoria { get; set; } = ""; // Usado en v2
}

public class ProductoCrearRequest
{
    public string Nombre { get; set; } = "";
    public decimal Precio { get; set; }
    public string Categoria { get; set; } = "";
}
