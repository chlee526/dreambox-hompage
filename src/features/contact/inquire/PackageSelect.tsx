'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { PackageItem } from '@/types/contactTypes';

interface PackageSelectProps {
    packageList: PackageItem[];
    initialValue?: string;
    onPackageChange?: (value: string | null) => void;
    readOnly?: boolean;
}

// 이름이 변경된 예시의 이전 저장값을 현재 이름으로 매핑
const LEGACY_EXAMPLE_NAMES: Record<string, string> = {
    '표지+지함형': '자석형(표지지함)',
};

// package와 example을 '-'로 구분해 저장하므로 첫 번째 '-' 기준으로만 분리
const parseInitial = (val: string | undefined) => {
    if (!val) return { pkg: null, ex: null };
    const idx = val.indexOf('-');
    if (idx === -1) return { pkg: val, ex: null };
    const ex = val.slice(idx + 1);
    return { pkg: val.slice(0, idx), ex: LEGACY_EXAMPLE_NAMES[ex] ?? ex };
};

export default function PackageSelect({ packageList, initialValue, onPackageChange, readOnly = false }: PackageSelectProps) {
    const initial = parseInitial(initialValue);
    const [selectedPackage, setSelectedPackage] = useState<string | null>(initial.pkg);
    const [selectedExample, setSelectedExample] = useState<string | null>(initial.ex);

    const selectedPackageItem = packageList.find((item) => item.package === selectedPackage);

    const handlePackageClick = (pkg: string) => {
        if (readOnly) return;
        const next = pkg === selectedPackage ? null : pkg;
        setSelectedPackage(next);
        setSelectedExample(null);
        onPackageChange?.(next);
    };

    const handleExampleClick = (exName: string) => {
        if (readOnly) return;
        const next = exName === selectedExample ? null : exName;
        setSelectedExample(next);
        onPackageChange?.(next ? `${selectedPackage}-${next}` : selectedPackage);
    };

    return (
        <div className="package-wrap">
            <div className="package-list">
                {packageList.map((item) => (
                    <button key={item.package} type="button" className={`package-btn${selectedPackage === item.package ? ' active' : ''}`} onClick={() => handlePackageClick(item.package)}>
                        {item.package}
                    </button>
                ))}
            </div>
            {selectedPackageItem && selectedPackageItem.example.length > 0 && (
                <div className="example-list">
                    {selectedPackageItem.example.map((ex) => (
                        <button key={ex.name} type="button" className={`example-btn${selectedExample === ex.name ? ' active' : ''}`} onClick={() => handleExampleClick(ex.name)}>
                            <div className="image-wrap">{ex.url && <Image src={ex.url} alt={ex.name} fill sizes="200px" />}</div>
                            <span className="name">{ex.name}</span>
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
