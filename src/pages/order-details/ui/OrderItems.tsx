import type { OrderLine } from '@/entities/work-order';
import { formatMoney, lineTotal } from '@/entities/work-order';

export function OrderItems({
  title,
  lines,
}: {
  title: string;
  lines: OrderLine[];
}) {
  return (
    <section className="order-details__items">
      <h2>
        {title}
        <span>{lines.length}</span>
      </h2>
      <div role="region" aria-label={title + ' table'} tabIndex={0}>
        <table aria-label={title}>
          <thead>
            <tr>
              {['Name', 'Quantity', 'Unit Price', 'Subtotal'].map((label) => (
                <th scope="col" key={label}>
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map((line, i) => (
              <tr key={i}>
                <td>{line.name}</td>
                <td>{line.quantity}</td>
                <td>{formatMoney(line.unitPrice)}</td>
                <td>{formatMoney(lineTotal(line))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!lines.length && <p>No {title.toLowerCase()} added yet.</p>}
    </section>
  );
}
