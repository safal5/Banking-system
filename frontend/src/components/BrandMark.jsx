export default function BrandMark({ className = 'brand-icon' }) {
  return <span className={className} aria-hidden="true">
    <img src="/images/bank-landmark.svg" alt="" />
  </span>;
}
