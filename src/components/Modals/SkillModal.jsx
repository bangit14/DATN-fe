import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import skillService from 'services/skillService';

export default function SkillModal({ isOpen, onClose, onSubmit }) {
  const { t } = useTranslation();
  
  // State dữ liệu
  const [categories, setCategories] = useState([]);
  const [skillsList, setSkillsList] = useState([]);
  
  // State lựa chọn
  const [selectedCategoryId, setSelectedCategoryId] = useState('');
  const [selectedSkillId, setSelectedSkillId] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  
  const [loadingCat, setLoadingCat] = useState(false);
  const [loadingSkill, setLoadingSkill] = useState(false);

  const levelOptions = [
    { value: 'BEGINNER', label: t('level_beginner') },
    { value: 'INTERMEDIATE', label: t('level_intermediate') },
    { value: 'ADVANCED', label: t('level_advanced') },
    { value: 'EXPERT', label: t('level_expert') }
  ];

  // 1. Load danh mục khi mở Modal
  useEffect(() => {
    if (isOpen) {
      loadCategories();
      // Reset state
      setSelectedCategoryId('');
      setSelectedSkillId('');
      setSelectedLevel('');
      setSkillsList([]);
    }
  }, [isOpen]);

  // 2. Load danh sách kỹ năng khi chọn danh mục
  useEffect(() => {
    if (selectedCategoryId) {
      loadSkills(selectedCategoryId);
    } else {
      setSkillsList([]);
      setSelectedSkillId('');
    }
  }, [selectedCategoryId]);

  const loadCategories = async () => {
    setLoadingCat(true);
    try {
      const data = await skillService.getAllCategories();
      setCategories(data);
    } catch (error) {
      // Error handling
    } finally {
      setLoadingCat(false);
    }
  };

  const loadSkills = async (categoryId) => {
    setLoadingSkill(true);
    try {
      const data = await skillService.getSkillsByCategory(categoryId);
      setSkillsList(data);
      setSelectedSkillId('');
    } catch (error) {
      // Error handling
    } finally {
      setLoadingSkill(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedSkillId || !selectedLevel) return;

    const skillObj = skillsList.find((skill) => String(skill.id) === String(selectedSkillId));

    onSubmit({
        skillId: selectedSkillId,
        skillName: skillObj?.name,
        level: selectedLevel 
    });
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-[100] bg-black/50" onClick={onClose}></div>
      <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto p-4">
        <div className="relative my-4 max-h-[calc(100vh-2rem)] w-full max-w-sm overflow-y-auto rounded-lg bg-white shadow-xl">
          
          <div className="flex items-center justify-between p-4 border-b border-blueGray-200">
            <h3 className="text-lg font-bold text-blueGray-700">{t('add_skill')}</h3>
            <button onClick={onClose} className="text-black opacity-50 text-2xl font-semibold hover:opacity-100">×</button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="p-6 space-y-4">
               
               {/* 1. Category Select */}
               <div>
                   <label className="block text-xs font-bold mb-2 uppercase text-blueGray-600">{t('category')}</label>
                   <select
                     value={selectedCategoryId}
                     onChange={(e) => setSelectedCategoryId(e.target.value)}
                     className="w-full px-3 py-3 rounded shadow text-sm border border-blueGray-300 bg-white focus:outline-none focus:ring-1 focus:ring-lightBlue-500"
                     disabled={loadingCat}
                   >
                     <option value="">{t('select_category_placeholder')}</option>
                     {categories.map((cat) => (
                       <option key={cat.id} value={cat.id}>{cat.name}</option>
                     ))}
                   </select>
               </div>

               {/* 2. Skill Select */}
               <div>
                   <label className="block text-xs font-bold mb-2 uppercase text-blueGray-600">{t('skill')}</label>
                   <select
                     value={selectedSkillId}
                     onChange={(e) => setSelectedSkillId(e.target.value)}
                     className="w-full px-3 py-3 rounded shadow text-sm border border-blueGray-300 bg-white focus:outline-none focus:ring-1 focus:ring-lightBlue-500"
                     disabled={!selectedCategoryId || loadingSkill}
                   >
                     <option value="">{t('select_skill_placeholder')}</option>
                     {loadingSkill ? (
                       <option>{t('loading_skills')}</option>
                     ) : (
                       skillsList.length > 0 ? (
                           skillsList.map((skill) => (
                               <option key={skill.id} value={skill.id}>{skill.name}</option>
                           ))
                       ) : (
                           selectedCategoryId && <option disabled>{t('empty_category')}</option>
                       )
                     )}
                   </select>
               </div>

               {/* 3. Level Select */}
               <div>
                   <label className="block text-xs font-bold mb-2 uppercase text-blueGray-600">{t('level')}</label>
                   <select
                     value={selectedLevel}
                     onChange={(e) => setSelectedLevel(e.target.value)}
                     className="w-full px-3 py-3 rounded shadow text-sm border border-blueGray-300 bg-white focus:outline-none focus:ring-1 focus:ring-lightBlue-500"
                   >
                     <option value="">Chọn trình độ</option>
                     {levelOptions.map((opt) => (
                       <option key={opt.value} value={opt.value}>{opt.label}</option>
                     ))}
                   </select>
               </div>

            </div>

            <div className="flex items-center justify-end p-4 border-t border-blueGray-200 bg-blueGray-50 rounded-b-lg">
              <button 
                type="button" 
                onClick={onClose} 
                className="text-red-500 font-bold uppercase px-4 py-2 text-xs mr-2 hover:bg-red-50 rounded transition-all"
              >
                {t('cancel')}
              </button>
              <button 
                type="submit" 
                className={`rounded px-4 py-2 text-xs font-bold uppercase text-white shadow transition-all hover:shadow-md ${!selectedSkillId || !selectedLevel ? 'cursor-not-allowed bg-gray-300' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                disabled={!selectedSkillId || !selectedLevel}
              >
                {t('add')}
              </button>
            </div>
          </form>

        </div>
      </div>
    </>
  );
}

SkillModal.propTypes = {
  isOpen: PropTypes.bool,
  onClose: PropTypes.func,
  onSubmit: PropTypes.func
};
