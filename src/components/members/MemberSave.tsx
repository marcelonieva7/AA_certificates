import { MemberForm } from '@/components/members/MemberForm';

import type { Member, NewMember } from '@/types';

type BaseProps = {
  close: () => void;
};

type AddProps = BaseProps & {
  mode: 'add';
  addMember: (newMember: NewMember) => Promise<void>;
};

type EditProps = BaseProps & {
  mode: 'edit';
  member: Member;
  updateMember: (member: Member) => Promise<void>;
};

type Props = AddProps | EditProps;

export const MemberSave: React.FC<Props> = ({ close, ...props }) => {
  const isEdit = props.mode === 'edit';
  const member = isEdit ? props.member : undefined;

  return (
    <MemberForm close={close} mode={props.mode} updateMember={isEdit ? props.updateMember : undefined} member={member} addMember={isEdit ? undefined : props.addMember} />
  )
}