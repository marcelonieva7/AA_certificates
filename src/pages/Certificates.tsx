import React, { useState, useRef, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

import { SegmentedControl } from '@/components/ui/navigation';
import { useMember } from '@/hooks/members/useMembers';
import { useSetting } from '@/hooks/useSettings';
import { useTemplate } from '@/hooks/useTemplates';
import { Combobox, type ComboboxOption } from '@/components/ui/form';
import { PreviewCanvas, DownloadPanel } from '@/components/features/preview';

import type { Member } from '@/types';

const Certificates: React.FC = () => {
    const location = useLocation()
    const { members } = useMember()
    const { templates: certTemplates } = useTemplate({ type: 'certificate' })
    const [groupName] = useSetting('groupName')
    const [selectedMemberId, setSelectedMemberId] = useState<string>(() => {
        if (location.state && location.state.selectedMemberId) {
            return location.state.selectedMemberId.toString();
        }
        return '';
    });
    const [selectedComboboxValue, setSelectedComboboxValue] = useState<ComboboxOption | null>(() => {
        if (location.state && location.state.selectedMemberId) {
            const memberIdStr = location.state.selectedMemberId.toString();
            const foundMember = members.find(mem => mem.id?.toString() === memberIdStr);
            if (foundMember) {
                return { value: memberIdStr, label: foundMember.name };
            }
        }
        return null;
    });
    const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
    const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
    const [years, setYears] = useState(1);
    const [hasYear, setHasYear] = useState(true);
    const [emissionDate, setEmissionDate] = useState(new Date().toISOString().split('T')[0]);

    const isLoaded = imgStatus === 'loaded'

    const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');

    const printRef = useRef<HTMLDivElement | null>(null);

    const [shouldAutoFit, setShouldAutoFit] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.innerWidth >= 1024;
        }
        return false;
    });

    const currentMember = useMemo(() => {
        return members.find(m => m.id?.toString() === selectedMemberId) ?? null;
    }, [members, selectedMemberId]);

    const computedComboboxValue = useMemo(() => {
        if (!selectedMemberId) return null;
        const member = members.find(m => m.id?.toString() === selectedMemberId);
        if (!member) return selectedComboboxValue;
        return { value: selectedMemberId, label: member.name };
    }, [selectedMemberId, members, selectedComboboxValue]);

    const selectedTemplate = certTemplates.find(t => t.id?.toString() === selectedTemplateId) ?? certTemplates[0];
    const canvasWidth = selectedTemplate?.width ?? 800;
    const canvasHeight = selectedTemplate?.height ?? 600;

    const handleMemberChange = (member: Member) => {
        setSelectedMemberId(member.id?.toString() || '');
        setSelectedComboboxValue({
            value: member.id?.toString() || '',
            label: member.name,
        });

        const isYearLess = member.sobrietyDate.startsWith('0000');
        setHasYear(!isYearLess);

        if (isYearLess) {
            setYears(0);
        } else {
            const start = new Date(member.sobrietyDate);
            const now = new Date();
            const diff = now.getFullYear() - start.getFullYear();
            setYears(diff > 0 ? diff : 1);
        }
    };

    const handleComboboxChange = (newValue: ComboboxOption | null) => {
        if (newValue) {
            const member = members.find(m => m.id?.toString() === newValue.value);
            if (member) {
                handleMemberChange(member);
            }
        } else {
            setSelectedMemberId('');
            setSelectedComboboxValue(null);
        }
    };

    const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setSelectedTemplateId(e.target.value)
    }

    const memberName = currentMember ? currentMember.name : "Nombre Miembro";

    const memberOptions: ComboboxOption[] = members.map((m) => ({
        value: `${m.id}`,
        label: m.name,
    }));

    const certificateData = {
        memberName,
        emissionDate,
        years,
        hasYear,
        groupName: groupName ?? undefined,
    };

    return (
        <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden">
            {/* Mobile Tabs */}
            <div className="lg:hidden flex px-4 pt-4 pb-2 bg-white dark:bg-surface-dark shrink-0 z-20">
                <SegmentedControl
                    options={[
                        { value: 'editor', label: 'Configuración' },
                        { value: 'preview', label: 'Vista Previa' },
                    ]}
                    value={activeTab}
                    onValueChange={(value) => {
                        setActiveTab(value as 'editor' | 'preview');
                        if (value === 'preview') {
                            setShouldAutoFit(true);
                        }
                    }}
                    className="w-full"
                    size="sm"
                />
            </div>

            {/* Controls Sidebar */}
            <aside className={`${activeTab === 'editor' ? 'flex' : 'hidden'} lg:flex w-full lg:w-100 flex-col border-r border-gray-200 dark:border-gray-800 bg-surface-light dark:bg-surface-dark overflow-y-auto z-10 h-full`}>
                <div className="p-6 md:p-8 flex flex-col gap-6">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2 text-primary mb-1">
                            <span className="material-symbols-outlined">workspace_premium</span>
                            <span className="text-sm font-bold uppercase tracking-wider">Certificación</span>
                        </div>
                        <h1 className="text-2xl font-black leading-tight">Generar Diploma</h1>
                        <p className="text-slate-500 text-sm">Selecciona un miembro y personaliza.</p>
                    </div>
                    <hr className="border-gray-100 dark:border-gray-700" />

                    <div className="flex flex-col gap-4">
                        <Combobox
                            options={memberOptions}
                            name="member"
                            label="Buscar Miembro"
                            placeholder="Escribe para buscar..."
                            value={computedComboboxValue}
                            onValueChange={handleComboboxChange}
                            filter={(itemValue, query) => {
                                const lowerQuery = query.toLowerCase();
                                return itemValue.label.toLowerCase().includes(lowerQuery) ||
                                       itemValue.value.toLowerCase().includes(lowerQuery);
                            }}
                            autoHighlight
                        />
                        <label className="flex flex-col gap-1.5">
                            <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Plantilla</span>
                            <select onChange={handleTemplateChange} value={selectedTemplateId} className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 py-3 px-3 text-sm focus:border-primary focus:ring-primary">
                                {certTemplates.map(t => (
                                    <option key={t.id} value={t.id}>{t.name}</option>
                                ))}
                            </select>
                        </label>

                        <div className="grid grid-cols-2 gap-4">
                            <label className={`flex flex-col gap-1.5 ${!hasYear ? 'opacity-50 pointer-events-none' : ''}`}>
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Años Sobriedad</span>
                                <div className="relative">
                                    <input
                                        type="number"
                                        value={years}
                                        onChange={(e) => setYears(parseInt(e.target.value))}
                                        className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 py-2.5 px-3 text-sm focus:border-primary focus:ring-primary"
                                    />
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-500 font-medium">AÑOS</span>
                                </div>
                            </label>
                            <label className="flex flex-col gap-1.5">
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Fecha Emisión</span>
                                <input
                                    type="date"
                                    className="w-full rounded-lg border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 py-2.5 px-3 text-sm focus:border-primary focus:ring-primary"
                                    value={emissionDate}
                                    onChange={(e) => setEmissionDate(e.target.value)}
                                />
                            </label>
                        </div>
                    </div>

                    <div className="mt-auto pt-4 flex flex-col gap-3">
                        <DownloadPanel
                            printRef={printRef}
                            canvasWidth={canvasWidth}
                            canvasHeight={canvasHeight}
                            fileName={currentMember ? `Diploma_${currentMember.name.replace(/\s+/g, '_')}` : 'Diploma'}
                            disabled={!selectedTemplate || !isLoaded || !currentMember}
                        />
                    </div>
                </div>
            </aside>

            {/* Preview Area */}
            <main className={`${activeTab === 'preview' ? 'flex' : 'hidden'} lg:flex flex-1`}>
                {selectedTemplate ? (
                    <PreviewCanvas
                        template={selectedTemplate}
                        type="certificate"
                        certificateData={certificateData}
                        imgStatus={imgStatus}
                        onImgStatusChange={setImgStatus}
                        innerRef={printRef}
                        showZoomControls
                        autoFitOnMount={shouldAutoFit}
                    />
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-500">
                        Cargando plantillas...
                    </div>
                )}
            </main>
        </div>
    );
};

export default Certificates;