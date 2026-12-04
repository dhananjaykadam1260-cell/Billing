import { fmt, fmtQty, fmtDate } from './utils.js';

function Kv({ k, v }) {
  return (
    <tr>
      <td>{k}</td>
      <td>:</td>
      <td>{v}</td>
    </tr>
  );
}

export default function Bill({ bill, t }) {
  const { seller, supplier } = bill;
  const showOther = t.other !== 0;

  return (
    <div className="bill">
      <div className="ttl">PURCHASE</div>

      <table className="grid">
        <tbody>
          <tr>
            <td className="seller">
              <div className="co">{seller.name || 'YOUR BUSINESS NAME'}</div>
              <div>{seller.address}</div>
              {seller.gstin && <div>GSTIN/UIN : {seller.gstin}</div>}
              {seller.state && <div>State Name : {seller.state}</div>}
              {seller.contact && <div>Contact : {seller.contact}</div>}
            </td>
            <td className="small">
              <div className="lbl">Invoice No.</div>
              <div className="strong">{bill.invNo}</div>
            </td>
            <td className="small">
              <div className="lbl">Dated</div>
              <div className="strong">{fmtDate(bill.date)}</div>
            </td>
          </tr>

          <tr>
            <td className="supplier">
              <div className="lbl">Supplier (Bill From)</div>
              <div className="supName">{supplier.name}</div>
              <div className="supState">State Name : {supplier.state}</div>
              <table className="kv">
                <tbody>
                  <Kv k="Mobile No" v={supplier.mobile} />
                  <Kv k="RST No" v={supplier.rst} />
                  <Kv k="Account No" v={supplier.account} />
                  <Kv k="Bank Name" v={supplier.bank} />
                </tbody>
              </table>
            </td>
            <td colSpan={2} className="refs">
              <div className="lbl">Supplier Invoice No. &amp; Date</div>
              <div>{bill.supInvNo}</div>
              <div className="lbl" style={{ marginTop: 10 }}>Other References</div>
              <div>{bill.otherRef}</div>
            </td>
          </tr>
        </tbody>
      </table>

      <table className="grid lines">
        <thead>
          <tr>
            <th className="sn">S/N<br />No.</th>
            <th>Description of Goods</th>
            <th className="qty">Quantity</th>
            <th className="rate">Rate</th>
            <th className="per">per</th>
            <th className="amt">Amount</th>
          </tr>
        </thead>
        <tbody>
          {t.lines.map((l, i) => (
            <tr key={i}>
              <td className="c">{i + 1}</td>
              <td className="strong">{l.desc}</td>
              <td className="r">{fmtQty(l.q)}</td>
              <td className="r">{fmt(l.r)}</td>
              <td className="c">{l.unit}</td>
              <td className="r">₹ {fmt(l.amt)}</td>
            </tr>
          ))}

          {showOther && (
            <tr>
              <td></td>
              <td>
                <div className="other">
                  <span>{bill.other.type === 'less' ? 'Less:' : 'Add:'}</span>
                  <span>{bill.other.label}</span>
                </div>
              </td>
              <td></td>
              <td></td>
              <td></td>
              <td className="r">₹ {fmt(t.other)}</td>
            </tr>
          )}

        </tbody>
        <tfoot>
          <tr>
            <td></td>
            <td className="r strong">Total</td>
            <td className="r strong">{fmtQty(t.qty)} {t.unit}</td>
            <td></td>
            <td></td>
            <td className="r strong">₹ {fmt(t.total)}</td>
          </tr>
        </tfoot>
      </table>

      <div className="words">
        <div className="lbl">Amount Chargeable (in words)</div>
        <div className="strong">{t.words}</div>
      </div>

      {bill.paid && <div className="stamp">PAID</div>}
    </div>
  );
}
