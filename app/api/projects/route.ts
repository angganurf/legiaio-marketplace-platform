import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { db } from '@/db';
import { user, project, projectCategory } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';

export async function GET(request: NextRequest) {
    try {
        // Get the authenticated user
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const category = searchParams.get('category');
        const location = searchParams.get('location');
        const budgetMin = searchParams.get('budgetMin');
        const budgetMax = searchParams.get('budgetMax');

        // Build query
        let query = db
            .select({
                id: project.id,
                title: project.title,
                description: project.description,
                budget: project.budget,
                location: project.location,
                status: project.status,
                featured: project.featured,
                deadline: project.deadline,
                createdAt: project.createdAt,
                client: {
                    name: user.name,
                    image: user.image,
                },
            })
            .from(project)
            .leftJoin(user, eq(project.clientId, user.id))
            .where(eq(project.status, 'open'))
            .limit(limit)
            .offset((page - 1) * limit);

        // Apply filters
        if (category) {
            // Add category filter
        }

        if (location) {
            query = query.where(eq(project.location, location));
        }

        if (budgetMin) {
            // Add budget filter
        }

        if (budgetMax) {
            // Add budget filter
        }

        const projects = await query;

        return NextResponse.json({
            projects,
            pagination: {
                page,
                limit,
                total: projects.length,
            },
        });

    } catch (error) {
        console.error('Get projects error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        // Get the authenticated user
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        if (!session?.user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const userId = session.user.id;

        // Check if user is a client
        if (session.user.role !== 'client') {
            return NextResponse.json(
                { error: 'Only clients can post projects' },
                { status: 403 }
            );
        }

        const formData = await request.formData();

        // Extract form data
        const title = formData.get('title') as string;
        const description = formData.get('description') as string;
        const categoryId = formData.get('categoryId') as string;
        const budget = parseInt(formData.get('budget') as string);
        const location = formData.get('location') as string;
        const deadline = formData.get('deadline') as string;
        const propertyType = formData.get('propertyType') as string;
        const roomType = formData.get('roomType') as string;
        const style = formData.get('style') as string;
        const requirements = JSON.parse(formData.get('requirements') as string || '[]');

        // Validate required fields
        if (!title || !description || !categoryId || !budget || !location) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Handle image uploads
        const uploadedImages = [];
        const imageFiles = formData.getAll('images') as File[];
        
        if (imageFiles.length > 0) {
            // Create uploads directory if it doesn't exist
            const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'projects');
            try {
                await mkdir(uploadsDir, { recursive: true });
            } catch (error) {
                // Directory might already exist
            }

            // Process each image
            for (const file of imageFiles) {
                const bytes = await file.arrayBuffer();
                const buffer = Buffer.from(bytes);
                
                // Generate unique filename
                const filename = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.name}`;
                const filepath = path.join(uploadsDir, filename);
                
                // Write file
                await writeFile(filepath, buffer);
                
                // Store the public URL
                uploadedImages.push(`/uploads/projects/${filename}`);
            }
        }

        // Generate project ID
        const projectId = `project_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Create project in database
        await db.insert(project).values({
            id: projectId,
            clientId: userId,
            title,
            description,
            categoryId,
            budget,
            location,
            deadline: deadline ? new Date(deadline) : null,
            images: uploadedImages,
            requirements,
            style,
            roomType,
            propertyType,
            status: 'open',
            featured: false,
            aiGenerated: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        // TODO: Send notifications to matching professionals
        // This would involve:
        // 1. Finding professionals that match the project criteria
        // 2. Sending email/push notifications
        // 3. Creating notification records in the database

        return NextResponse.json({
            success: true,
            projectId,
            message: 'Project created successfully',
        });

    } catch (error) {
        console.error('Project creation error:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}