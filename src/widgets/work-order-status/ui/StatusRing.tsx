import { Pie, PieChart } from 'recharts';

type StatusRingProps = {
  items: { label: string; count: number; fill: string }[];
};

export default function StatusRing({ items }: StatusRingProps) {
  return (
    <PieChart width={144} height={144} accessibilityLayer={false}>
      <Pie
        data={items}
        dataKey="count"
        nameKey="label"
        startAngle={90}
        endAngle={-270}
        innerRadius={52}
        outerRadius={66}
        paddingAngle={4}
        stroke="none"
        isAnimationActive={false}
        rootTabIndex={-1}
      />
    </PieChart>
  );
}
