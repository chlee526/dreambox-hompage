'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import PwModal from './PwModal';
import { getKstToday } from '@/lib/date';

const PAGE_GROUP_SIZE = 10;

interface ContactItem {
    seq: number;
    title: string;
    author: string;
    date: string;
    status?: string;
}

interface ContactTableProps {
    data: ContactItem[];
    perPage?: number;
    detailBasePath?: string; // 설정 시 클릭하면 해당 경로로 바로 이동 (관리자용)
}

const maskName = (name: string) => {
    if (name.length === 2) return name[0] + 'O';
    if (name.length === 3) return name[0] + 'O' + name[2];
    if (name.length === 4) return name[0] + 'OO' + name[3];
    return name;
};

const maskAuthor = (author: string) => {
    const slashIndex = author.indexOf('/');
    if (slashIndex !== -1) {
        const namePart = author.slice(0, slashIndex).trim();
        const restPart = author.slice(slashIndex + 1).trim();
        return maskName(namePart) + (restPart ? ` / ${restPart}` : '');
    }
    const spaceIndex = author.indexOf(' ');
    if (spaceIndex !== -1) {
        return maskName(author.slice(0, spaceIndex)) + author.slice(spaceIndex);
    }
    return maskName(author);
};

const today = getKstToday();

export default function ContactTable({ data, perPage = 10, detailBasePath }: ContactTableProps) {
    const router = useRouter();
    const [currentPage, setCurrentPage] = useState(1);
    const [inputValue, setInputValue] = useState('');
    const [searchKeyword, setSearchKeyword] = useState('');
    const [modalSeq, setModalSeq] = useState<number | null>(null);

    const handleTitleClick = (seq: number) => {
        if (detailBasePath) {
            router.push(`${detailBasePath}/${seq}`);
        } else {
            setModalSeq(seq);
        }
    };

    const filtered = data.filter((item) => item.title.includes(searchKeyword) || item.author.includes(searchKeyword));
    const totalPages = Math.ceil(filtered.length / perPage);
    const startIndex = (currentPage - 1) * perPage;
    const currentData = filtered.slice(startIndex, startIndex + perPage);

    // 페이지 번호를 10개 단위 그룹으로 표시 (1~10, 11~20 ...)
    const groupStart = Math.floor((currentPage - 1) / PAGE_GROUP_SIZE) * PAGE_GROUP_SIZE + 1;
    const groupEnd = Math.min(groupStart + PAGE_GROUP_SIZE - 1, totalPages);
    const hasPrevGroup = groupStart > 1;
    const hasNextGroup = groupEnd < totalPages;

    const handleSearch = () => {
        setSearchKeyword(inputValue);
        setCurrentPage(1);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') handleSearch();
    };

    return (
        <div className="contact-table-wrap">
            <div className="search-area">
                <input placeholder="제목 / 작성자" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown} />
                <button className="search-btn" onClick={handleSearch}></button>
            </div>
            <table className="contact-table">
                <colgroup>
                    <col className="col-no" />
                    <col className="col-title" />
                    <col className="col-author" />
                    <col className="col-date" />
                </colgroup>
                <thead>
                    <tr>
                        <th>No</th>
                        <th>제목</th>
                        <th>작성자</th>
                        <th>등록일</th>
                    </tr>
                </thead>
                <tbody>
                    {currentData.map((item, index) => (
                        <tr key={item.seq}>
                            <td>{filtered.length - (startIndex + index)}</td>
                            <td className="title">
                                <span onClick={() => handleTitleClick(item.seq)}>{item.title}</span>
                                {detailBasePath && (
                                    <span className={`status-badge ${item.status === '답변완료' ? 'is-done' : 'is-received'}`}>{item.status ?? '접수완료'}</span>
                                )}
                                {item.date.slice(0, 10) === today && <span className="new-badge">N</span>}
                            </td>
                            <td className="author">{maskAuthor(item.author)}</td>
                            <td>{item.date}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div className="inquire-area">
                <button onClick={() => router.push(`/contact/inquire`)}>글쓰기</button>
            </div>

            <div className="pagination">
                <button className="page-btn prev double" onClick={() => setCurrentPage(groupStart - PAGE_GROUP_SIZE)} disabled={!hasPrevGroup}>
                    <Image src="/assets/image/icon/chevron-left.svg" alt="" width={20} height={20} unoptimized />
                    <Image src="/assets/image/icon/chevron-left.svg" alt="이전 10페이지" width={20} height={20} unoptimized />
                </button>
                <button className="page-btn prev" onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1}>
                    <Image src="/assets/image/icon/chevron-left.svg" alt="이전" width={20} height={20} unoptimized />
                </button>
                {Array.from({ length: Math.max(0, groupEnd - groupStart + 1) }, (_, i) => groupStart + i).map((page) => (
                    <button key={page} className={`page-btn${currentPage === page ? ' active' : ''}`} onClick={() => setCurrentPage(page)}>
                        {page}
                    </button>
                ))}
                <button className="page-btn next" onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                    <Image src="/assets/image/icon/chevron-right.svg" alt="다음" width={20} height={20} unoptimized />
                </button>
                <button className="page-btn next double" onClick={() => setCurrentPage(groupStart + PAGE_GROUP_SIZE)} disabled={!hasNextGroup}>
                    <Image src="/assets/image/icon/chevron-right.svg" alt="" width={20} height={20} unoptimized />
                    <Image src="/assets/image/icon/chevron-right.svg" alt="다음 10페이지" width={20} height={20} unoptimized />
                </button>
            </div>

            {modalSeq !== null && <PwModal seq={modalSeq} onClose={() => setModalSeq(null)} />}
        </div>
    );
}
