import React, { useState, useRef } from 'react';
import { Select } from 'antd';
import type { BaseSelectRef } from 'rc-select';

const { Option } = Select;

interface Project {
    prjCode: string;
    prjName: string;
}

interface SearchableDropdownProps {
    projects: Project[];
    onSelect: (projectId: string) => void;
}

const SearchableDropdown: React.FC<SearchableDropdownProps> = ({ projects }) => {
    const [searchValue, setSearchValue] = useState('');
    const selectRef = useRef<BaseSelectRef>(null);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState<string>();

    // Helper: blur the internal input
    const blurInput = () => {
        // AntD v5 input is an input inside selectRef div with class ant-select-selector input inside
        selectRef.current?.blur();
    };

    const handleChange = (val: string) => {
        setValue(val);
        setSearchValue('');
        setOpen(false);

        // 👇 Blur the select input cleanly after selection
        setTimeout(() => {
            blurInput()// safe blur
        }, 100);
    };

    const handleSearch = (val: string) => {
        setSearchValue(val);
        if (!open) setOpen(true); // open dropdown on typing
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Enter') {
            setOpen(false);
            setSearchValue('');
            setTimeout(() => {
                blurInput();
            }, 100);
        }
    };

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label htmlFor="project-select" style={{ whiteSpace: 'nowrap' }}>
                Please select project:
            </label>
            <Select
                ref={selectRef}
                showSearch
                value={value}
                searchValue={searchValue}
                open={open}
                onChange={handleChange}
                onSearch={handleSearch}
                onKeyDown={handleKeyDown}
                placeholder="Select a project"
                optionFilterProp="children"
                style={{ minWidth: 150 }}
                dropdownStyle={{ width: 250 }}
                filterOption={(input, option) => {
                    const opt = option as React.ReactElement<{ children: string }>;
                    return (
                        typeof opt.props.children === 'string' &&
                        opt.props.children.toLowerCase().includes(input.toLowerCase())
                    );
                }}
                onDropdownVisibleChange={(vis) => setOpen(vis)}
                allowClear
            >
                {projects.map((project) => (
                    <Option key={project.prjCode} value={project.prjCode}>
                        {project.prjName}
                    </Option>
                ))}
            </Select>
        </div>
    );
};

export default SearchableDropdown;
