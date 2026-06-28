'use client';

import { useState, useEffect } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, Save, Upload } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/context/ToastContext';
import { productFormSchema, ProductFormValues } from '@/lib/validationSchemas';
import { getCategories } from '@/services/categoryService';
import { createProduct, updateProduct } from '@/services/productService';
import { Category, Product } from '@/types';

interface ProductFormProps {
  initialProduct?: Product;
}

export function ProductForm({ initialProduct }: ProductFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<FileList | null>(null);
  const [brochureFile, setBrochureFile] = useState<File | null>(null);

  const isEditMode = !!initialProduct;

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialProduct?.name || '',
      category: typeof initialProduct?.category === 'object' ? initialProduct.category._id : (initialProduct?.category as string) || '',
      grade: initialProduct?.grade || '',
      description: initialProduct?.description || '',
      featured: initialProduct?.featured || false,
      metaTitle: initialProduct?.metaTitle || '',
      metaDescription: initialProduct?.metaDescription || '',
      specifications: initialProduct?.specifications?.length
        ? initialProduct.specifications
        : [{ key: '', value: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'specifications' });

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const onSubmit = async (values: ProductFormValues) => {
    try {
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('category', values.category);
      formData.append('grade', values.grade);
      formData.append('description', values.description);
      formData.append('featured', String(values.featured || false));
      if (values.metaTitle) formData.append('metaTitle', values.metaTitle);
      if (values.metaDescription) formData.append('metaDescription', values.metaDescription);

      const cleanSpecs = (values.specifications || []).filter((s) => s.key && s.value);
      formData.append('specifications', JSON.stringify(cleanSpecs));

      if (imageFile) formData.append('image', imageFile);
      if (galleryFiles) Array.from(galleryFiles).forEach((file) => formData.append('gallery', file));
      if (brochureFile) formData.append('brochure', brochureFile);

      if (isEditMode && initialProduct) {
        await updateProduct(initialProduct._id, formData);
        showToast('Product updated successfully');
      } else {
        await createProduct(formData);
        showToast('Product created successfully');
      }
      router.push('/admin/products');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to save product', 'error');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
      <div className="grid gap-6 border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10 lg:grid-cols-2">
        <Input label="Product Name" required error={errors.name?.message} {...register('name')} />
        <Select
          label="Category"
          required
          placeholder="Select a category"
          error={errors.category?.message}
          options={categories.map((c) => ({ label: c.name, value: c._id }))}
          {...register('category')}
        />
        <Input label="Grade" required placeholder="e.g. SS 304 / 316L" error={errors.grade?.message} {...register('grade')} />
        <div className="flex items-center gap-2 pt-7">
          <input id="featured" type="checkbox" className="h-4 w-4" {...register('featured')} />
          <label htmlFor="featured" className="text-sm font-medium text-navy dark:text-cream">
            Mark as Featured
          </label>
        </div>
        <div className="lg:col-span-2">
          <Textarea label="Description" required rows={4} error={errors.description?.message} {...register('description')} />
        </div>
      </div>

      <div className="border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10">
        <h3 className="font-display text-base font-semibold text-navy dark:text-cream">Specifications</h3>
        <div className="mt-4 flex flex-col gap-3">
          {fields.map((field, index) => (
            <div key={field.id} className="flex items-end gap-3">
              <div className="flex-1">
                <Input placeholder="Spec name (e.g. Standard)" {...register(`specifications.${index}.key`)} />
              </div>
              <div className="flex-1">
                <Input placeholder="Spec value (e.g. ASTM A312)" {...register(`specifications.${index}.value`)} />
              </div>
              <Button type="button" variant="ghost" size="sm" onClick={() => remove(index)} disabled={fields.length <= 1}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => append({ key: '', value: '' })}>
          <Plus className="h-4 w-4" /> Add Specification
        </Button>
      </div>

      <div className="grid gap-6 border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10 lg:grid-cols-3">
        <div>
          <label className="text-sm font-medium text-navy dark:text-cream">Main Image</label>
          <label className="mt-1.5 flex cursor-pointer flex-col items-center gap-2 border border-dashed border-navy/20 px-4 py-6 text-center hover:bg-navy/[0.02] dark:border-cream/20">
            <Upload className="h-5 w-5 text-ink/40 dark:text-cream/40" />
            <span className="text-xs text-ink/60 dark:text-cream/60">
              {imageFile ? imageFile.name : 'Click to upload (JPEG, PNG, WEBP)'}
            </span>
            <input type="file" accept="image/*" className="hidden" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </label>
        </div>
        <div>
          <label className="text-sm font-medium text-navy dark:text-cream">Gallery Images</label>
          <label className="mt-1.5 flex cursor-pointer flex-col items-center gap-2 border border-dashed border-navy/20 px-4 py-6 text-center hover:bg-navy/[0.02] dark:border-cream/20">
            <Upload className="h-5 w-5 text-ink/40 dark:text-cream/40" />
            <span className="text-xs text-ink/60 dark:text-cream/60">
              {galleryFiles ? `${galleryFiles.length} file(s) selected` : 'Up to 10 images'}
            </span>
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => setGalleryFiles(e.target.files)} />
          </label>
        </div>
        <div>
          <label className="text-sm font-medium text-navy dark:text-cream">PDF Brochure</label>
          <label className="mt-1.5 flex cursor-pointer flex-col items-center gap-2 border border-dashed border-navy/20 px-4 py-6 text-center hover:bg-navy/[0.02] dark:border-cream/20">
            <Upload className="h-5 w-5 text-ink/40 dark:text-cream/40" />
            <span className="text-xs text-ink/60 dark:text-cream/60">
              {brochureFile ? brochureFile.name : 'Upload PDF brochure'}
            </span>
            <input type="file" accept="application/pdf" className="hidden" onChange={(e) => setBrochureFile(e.target.files?.[0] || null)} />
          </label>
        </div>
      </div>

      <div className="grid gap-6 border border-navy/10 bg-white p-6 dark:border-cream/10 dark:bg-navy-light/10 lg:grid-cols-2">
        <Input label="Meta Title (SEO)" placeholder="Defaults to product name" error={errors.metaTitle?.message} {...register('metaTitle')} />
        <Input
          label="Meta Description (SEO)"
          placeholder="Defaults to product description"
          error={errors.metaDescription?.message}
          {...register('metaDescription')}
        />
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={() => router.push('/admin/products')}>
          Cancel
        </Button>
        <Button type="submit" isLoading={isSubmitting}>
          <Save className="h-4 w-4" /> {isEditMode ? 'Save Changes' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
}
