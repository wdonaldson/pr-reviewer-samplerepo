namespace Contoso.Invoicing;

public sealed record InvoiceLine(string Sku, int Quantity, long UnitPriceCents);

public sealed class InvoiceService
{
    private readonly decimal _taxRate;

    public InvoiceService(decimal taxRate)
    {
        if (taxRate < 0m || taxRate > 0.5m)
        {
            throw new ArgumentOutOfRangeException(nameof(taxRate), "The tax rate is a fraction from 0 to 0.5.");
        }

        _taxRate = taxRate;
    }

    /// <summary>The invoice total in whole cents: the lines, then tax rounded to the nearest cent.</summary>
    public long TotalCents(IEnumerable<InvoiceLine> lines)
    {
        long net = 0;
        foreach (var line in lines)
        {
            net += checked(line.Quantity * line.UnitPriceCents);
        }

        var tax = (long)Math.Round(net * _taxRate, MidpointRounding.AwayFromZero);
        return net + tax;
    }

    public string Render(string invoiceNumber, IEnumerable<InvoiceLine> lines)
    {
        var rows = lines.Select(l => $"{l.Sku} x{l.Quantity} = {l.Quantity * l.UnitPriceCents / 100m:0.00}");
        return $"Invoice {invoiceNumber}\n{string.Join("\n", rows)}\nTotal {TotalCents(lines) / 100m:0.00}";
    }
}
