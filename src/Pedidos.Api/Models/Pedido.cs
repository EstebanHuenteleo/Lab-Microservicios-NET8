namespace Pedidos.Api.Models;

public class Pedido
{
    public int Id { get; set; }
    public int IdProducto { get; set; }
    public string NombreProducto { get; set; } = "";
    public int Cantidad { get; set; }
    public DateTime FechaCreacion { get; set; }
    public string Estado { get; set; } = "Pendiente"; // Usado en v2
}

public class PedidoCrearRequest
{
    public int IdProducto { get; set; }
    public int Cantidad { get; set; }
}

public class PedidoCambiarEstadoRequest
{
    public string Estado { get; set; } = "";
}
