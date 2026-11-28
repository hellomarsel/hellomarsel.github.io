import { Select } from '@base-ui/react/select';
import { Check, ChevronDown } from './icons';
import { fixDanglingPrepositions } from '../../utils/typography';

export function FormSelect({ id, name, options, value, onChange }: {
  id: string; name: string; options: string[]; value: string; onChange: (value: string) => void;
}) {
  return <Select.Root name={name} items={options.map(option => ({ label: fixDanglingPrepositions(option), value: option }))} value={value} onValueChange={next => { if (next !== null) onChange(next); }} modal={false}>
    <Select.Trigger id={id} className="form-select-trigger">
      <Select.Value className="form-select-value" />
      <Select.Icon className="form-select-icon"><ChevronDown size={16} /></Select.Icon>
    </Select.Trigger>
    <Select.Portal>
      <Select.Positioner sideOffset={6} alignItemWithTrigger={false} collisionPadding={12} className="form-select-positioner">
        <Select.Popup data-form-select-popup className="form-select-popup" data-lenis-prevent>
          <Select.List className="form-select-list custom-scrollbar">
            {options.map(option => <Select.Item key={option} value={option} className="form-select-item">
              <Select.ItemText>{fixDanglingPrepositions(option)}</Select.ItemText>
              <Select.ItemIndicator className="form-select-indicator"><Check size={15} /></Select.ItemIndicator>
            </Select.Item>)}
          </Select.List>
        </Select.Popup>
      </Select.Positioner>
    </Select.Portal>
  </Select.Root>;
}
