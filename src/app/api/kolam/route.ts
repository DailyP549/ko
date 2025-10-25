// import { KolamGenerator } from '@/utils/kolamGenerator';
// import { generateKolamSVG } from '@/utils/svgGenerator';
// import { NextRequest, NextResponse } from 'next/server';

// const BACKEND_URL = 'http://127.0.0.1:5000';

// export async function GET(request: NextRequest) {
//   try {
//     const { searchParams } = new URL(request.url);

//     const size = Math.max(3, Math.min(15, parseInt(searchParams.get('size') || '7')));
//     const background = searchParams.get('background') || '#7b3306';
//     const brush = searchParams.get('brush') || '#ffffff';

//     const pattern = KolamGenerator.generateKolam1D(size);

//     const svgContent = generateKolamSVG(pattern, {
//       background,
//       brush,
//     });

//     return new NextResponse(svgContent, {
//       headers: {
//         'Content-Type': 'image/svg+xml',
//         'Cache-Control': 'public, max-age=3600',
//       },
//     });
//   } catch (error) {
//     console.error('Error generating kolam SVG:', error);
//     return NextResponse.json(
//       { error: 'Failed to generate kolam pattern' },
//       { status: 500 }
//     );
//   }
// }

// export async function POST(request: NextRequest) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const action = searchParams.get('action');

//     if (!action || !['analyze', 'recreate', 'login'].includes(action)) {
//       return NextResponse.json(
//         { error: 'Invalid action. Use ?action=analyze, ?action=recreate, or ?action=login' },
//         { status: 400 }
//       );
//     }

//     // Handle login action
//     if (action === 'login') {
//       const { email, password } = await request.json();

//       if (email === 'admin@rangolix.com' && password === 'admin123') {
//         return NextResponse.json({
//           success: true,
//           user: { id: 1, name: 'Admin', email },
//         });
//       }

//       return NextResponse.json({ success: false }, { status: 401 });
//     }

//     // Handle analyze and recreate actions
//     const formData = await request.formData();
//     const image = formData.get('image') as File;

//     if (!image) {
//       return NextResponse.json(
//         { error: 'No image file provided' },
//         { status: 400 }
//       );
//     }

//     const backendFormData = new FormData();
//     backendFormData.append('image', image);

//     if (action === 'recreate') {
//       const stroke_color = formData.get('stroke_color') as string || 'black';
//       const dot_color = formData.get('dot_color') as string || 'red';
//       const stroke_width = formData.get('stroke_width') as string || '2';
//       const dot_radius = formData.get('dot_radius') as string || '3';

//       backendFormData.append('stroke_color', stroke_color);
//       backendFormData.append('dot_color', dot_color);
//       backendFormData.append('stroke_width', stroke_width);
//       backendFormData.append('dot_radius', dot_radius);
//     }

//     const backendResponse = await fetch(`${BACKEND_URL}/${action}`, {
//       method: 'POST',
//       body: backendFormData,
//     });

//     if (!backendResponse.ok) {
//       const errorText = await backendResponse.text();
//       return NextResponse.json(
//         { error: `Backend error: ${errorText}` },
//         { status: backendResponse.status }
//       );
//     }

//     if (action === 'analyze') {
//       const data = await backendResponse.json();
//       return NextResponse.json(data);
//     } else if (action === 'recreate') {
//       const svgContent = await backendResponse.text();
//       return new NextResponse(svgContent, {
//         headers: {
//           'Content-Type': 'image/svg+xml',
//         },
//       });
//     }

//     return NextResponse.json(
//       { error: 'Unknown action' },
//       { status: 400 }
//     );

//   } catch (error) {
//     console.error('Error proxying to backend:', error);
//     return NextResponse.json(
//       { error: 'Failed to process request' },
//       { status: 500 }
//     );
//   }
// }


import { KolamGenerator } from '@/utils/kolamGenerator';
import { generateKolamSVG } from '@/utils/svgGenerator';
import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = 'http://127.0.0.1:5000';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const size = Math.max(3, Math.min(15, parseInt(searchParams.get('size') || '7')));
    const background = searchParams.get('background') || '#7b3306';
    const brush = searchParams.get('brush') || '#ffffff';

    const pattern = KolamGenerator.generateKolam1D(size);

    const svgContent = generateKolamSVG(pattern, {
      background,
      brush,
    });

    return new NextResponse(svgContent, {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Error generating kolam SVG:', error);
    return NextResponse.json(
      { error: 'Failed to generate kolam pattern' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');

    if (!action || !['analyze', 'recreate', 'login'].includes(action)) {
      return NextResponse.json(
        { error: 'Invalid action. Use ?action=analyze, ?action=recreate, or ?action=login' },
        { status: 400 }
      );
    }

    // Handle login action
    if (action === 'login') {
      const { email, password } = await request.json();

      if (email === 'admin@rangolix.com' && password === 'admin123') {
        return NextResponse.json({
          success: true,
          user: { id: 1, name: 'Admin', email },
        });
      }

      return NextResponse.json({ success: false }, { status: 401 });
    }

    // Handle analyze and recreate actions
    const formData = await request.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    const backendFormData = new FormData();
    backendFormData.append('image', image);

    if (action === 'recreate') {
      const stroke_color = formData.get('stroke_color') as string || 'black';
      const dot_color = formData.get('dot_color') as string || 'red';
      const stroke_width = formData.get('stroke_width') as string || '2';
      const dot_radius = formData.get('dot_radius') as string || '3';

      backendFormData.append('stroke_color', stroke_color);
      backendFormData.append('dot_color', dot_color);
      backendFormData.append('stroke_width', stroke_width);
      backendFormData.append('dot_radius', dot_radius);
    }

    const backendResponse = await fetch(`${BACKEND_URL}/${action}`, {
      method: 'POST',
      body: backendFormData,
    });

    if (!backendResponse.ok) {
      const errorText = await backendResponse.text();
      return NextResponse.json(
        { error: `Backend error: ${errorText}` },
        { status: backendResponse.status }
      );
    }

    if (action === 'analyze') {
      const data = await backendResponse.json();
      return NextResponse.json(data);
    } else if (action === 'recreate') {
      const svgContent = await backendResponse.text();
      return new NextResponse(svgContent, {
        headers: {
          'Content-Type': 'image/svg+xml',
        },
      });
    }

    return NextResponse.json(
      { error: 'Unknown action' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Error proxying to backend:', error);
    return NextResponse.json(
      { error: 'Failed to process request' },
      { status: 500 }
    );
  }
}

// export async function POST(request: NextRequest) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const action = searchParams.get('action');

//     if (!action || !['analyze', 'recreate'].includes(action)) {
//       return NextResponse.json(
//         { error: 'Invalid action. Use ?action=analyze or ?action=recreate' },
//         { status: 400 }
//       );
//     }

//     const formData = await request.formData();
//     const image = formData.get('image') as File;

//     if (!image) {
//       return NextResponse.json(
//         { error: 'No image file provided' },
//         { status: 400 }
//       );
//     }

//     // Optional: Handle login only if action is 'login'
//     if (action === 'login') {
//       const { email, password } = await request.json();

//       if (email === 'admin@rangolix.com' && password === 'admin123') {
//         return NextResponse.json({
//           success: true,
//           user: { id: 1, name: 'Admin', email },
//         });
//       }

//       return NextResponse.json({ success: false }, { status: 401 });
//     }

//     const backendFormData = new FormData();
//     backendFormData.append('image', image);

//     if (action === 'recreate') {
//       const stroke_color = formData.get('stroke_color') as string || 'black';
//       const dot_color = formData.get('dot_color') as string || 'red';
//       const stroke_width = formData.get('stroke_width') as string || '2';
//       const dot_radius = formData.get('dot_radius') as string || '3';

//       backendFormData.append('stroke_color', stroke_color);
//       backendFormData.append('dot_color', dot_color);
//       backendFormData.append('stroke_width', stroke_width);
//       backendFormData.append('dot_radius', dot_radius);
//     }

//     const backendResponse = await fetch(`${BACKEND_URL}/${action}`, {
//       method: 'POST',
//       body: backendFormData,
//     });

//     if (!backendResponse.ok) {
//       const errorText = await backendResponse.text();
//       return NextResponse.json(
//         { error: `Backend error: ${errorText}` },
//         { status: backendResponse.status }
//       );
//     }

//     if (action === 'analyze') {
//       const data = await backendResponse.json();
//       return NextResponse.json(data);
//     } else if (action === 'recreate') {
//       const svgContent = await backendResponse.text();
//       return new NextResponse(svgContent, {
//         headers: {
//           'Content-Type': 'image/svg+xml',
//         },
//       });
//     }
//   } catch (error) {
//     console.error('Error proxying to backend:', error);
//     return NextResponse.json(
//       { error: 'Failed to process request' },
//       { status: 500 }
//     );
//   }
// }




// import { KolamGenerator } from '@/utils/kolamGenerator';
// import { generateKolamSVG } from '@/utils/svgGenerator';
// import { NextRequest, NextResponse } from 'next/server';

// const BACKEND_URL = 'http://127.0.0.1:5000';

// export async function GET(request: NextRequest) {
//   try {
//     const { searchParams } = new URL(request.url);

//     const size = Math.max(3, Math.min(15, parseInt(searchParams.get('size') || '7')));
//     const background = searchParams.get('background') || '#7b3306';
//     const brush = searchParams.get('brush') || '#ffffff';

//     const pattern = KolamGenerator.generateKolam1D(size);

//     const svgContent = generateKolamSVG(pattern, {
//       background,
//       brush,
//     });

//     return new NextResponse(svgContent, {
//       headers: {
//         'Content-Type': 'image/svg+xml',
//         'Cache-Control': 'public, max-age=3600',
//       },
//     });
//   } catch (error) {
//     console.error('Error generating kolam SVG:', error);
//     return NextResponse.json(
//       { error: 'Failed to generate kolam pattern' },
//       { status: 500 }
//     );
//   }
// }

// export async function POST(request: NextRequest) {
//   try {
//     const { searchParams } = new URL(request.url);
//     const action = searchParams.get('action');

//     if (!action || !['analyze', 'recreate'].includes(action)) {
//       return NextResponse.json(
//         { error: 'Invalid action. Use ?action=analyze or ?action=recreate' },
//         { status: 400 }
//       );
//     }

//     const formData = await request.formData();
//     const image = formData.get('image') as File;

//     if (!image) {
//       return NextResponse.json(
//         { error: 'No image file provided' },
//         { status: 400 }
//       );
//     }

//     const { email, password } = await request.json();

//     if (email === 'admin@rangolix.com' && password === 'admin123') {
//       return NextResponse.json({
//         success: true,
//         user: { id: 1, name: 'Admin', email },
//       });
//     }

//     return NextResponse.json({ success: false }, { status: 401 });

//     const backendFormData = new FormData();
//     backendFormData.append('image', image);

//     if (action === 'recreate') {
//       const stroke_color = formData.get('stroke_color') as string || 'black';
//       const dot_color = formData.get('dot_color') as string || 'red';
//       const stroke_width = formData.get('stroke_width') as string || '2';
//       const dot_radius = formData.get('dot_radius') as string || '3';

//       backendFormData.append('stroke_color', stroke_color);
//       backendFormData.append('dot_color', dot_color);
//       backendFormData.append('stroke_width', stroke_width);
//       backendFormData.append('dot_radius', dot_radius);
//     }

//     const backendResponse = await fetch(`${BACKEND_URL}/${action}`, {
//       method: 'POST',
//       body: backendFormData,
//     });

//     if (!backendResponse.ok) {
//       const errorText = await backendResponse.text();
//       return NextResponse.json(
//         { error: `Backend error: ${errorText}` },
//         { status: backendResponse.status }
//       );
//     }

//     if (action === 'analyze') {
//       const data = await backendResponse.json();
//       return NextResponse.json(data);
//     } else if (action === 'recreate') {
//       const svgContent = await backendResponse.text();
//       return new NextResponse(svgContent, {
//         headers: {
//           'Content-Type': 'image/svg+xml',
//         },
//       });
//     }
//   } catch (error) {
//     console.error('Error proxying to backend:', error);
//     return NextResponse.json(
//       { error: 'Failed to process request' },
//       { status: 500 }
//     );
//   }
// }




// // import { KolamGenerator } from '@/utils/kolamGenerator';
// // import { generateKolamSVG } from '@/utils/svgGenerator';
// // import { NextRequest, NextResponse } from 'next/server';
// // const BACKEND_URL = 'http://127.0.0.1:5000';

// // export async function GET(request: NextRequest) {
// // 	try {
// // 		const { searchParams } = new URL(request.url);

// // 		// Parse parameters with defaults
// // 		const size = Math.max(3, Math.min(15, parseInt(searchParams.get('size') || '7')));
// // 		const background = searchParams.get('background') || '#7b3306'; // amber-900
// // 		const brush = searchParams.get('brush') || '#ffffff'; // white

// // 		// Generate the kolam pattern
// // 		const pattern = KolamGenerator.generateKolam1D(size);

// // 		// Generate SVG using the utility function
// // 		const svgContent = generateKolamSVG(pattern, {
// // 			background,
// // 			brush,
// // 		});

// // 		return new NextResponse(svgContent, {
// // 			headers: {
// // 				'Content-Type': 'image/svg+xml',
// // 				'Cache-Control': 'public, max-age=3600',
// // 			},
// // 		});

// // 	} catch (error) {
// // 		console.error('Error generating kolam SVG:', error);
// // 		return NextResponse.json(
// // 			{ error: 'Failed to generate kolam pattern' },
// // 			{ status: 500 }
// // 		);
// // 	}
// // }


// // export async function POST(request: NextRequest) {
// // 	try {
// // 		const { searchParams } = new URL(request.url);
// // 		const action = searchParams.get('action'); // 'analyze' or 'recreate'

// // 		if (!action || !['analyze', 'recreate'].includes(action)) {
// // 			return NextResponse.json(
// // 				{ error: 'Invalid action. Use ?action=analyze or ?action=recreate' },
// // 				{ status: 400 }
// // 			);
// // 		}

// // 		const formData = await request.formData();
// // 		const image = formData.get('image') as File;

// // 		if (!image) {
// // 			return NextResponse.json(
// // 				{ error: 'No image file provided' },
// // 				{ status: 400 }
// // 			);
// // 		}
// // 		 const { email, password } = await request.json();

// //   // Validate credentials (in real app, check against database)
// //   if (email === 'admin@rangolix.com' && password === 'admin123') {
// //     return NextResponse.json({ 
// //       success: true, 
// //       user: { id: 1, name: 'Admin', email } 
// //     });
// //   }

// //   return NextResponse.json({ success: false }, { status: 401 });

// // 		// Prepare form data for backend
// // 		const backendFormData = new FormData();
// // 		backendFormData.append('image', image);

// // 		// Add customization params for recreate
// // 		if (action === 'recreate') {
// // 			const stroke_color = formData.get('stroke_color') as string || 'black';
// // 			const dot_color = formData.get('dot_color') as string || 'red';
// // 			const stroke_width = formData.get('stroke_width') as string || '2';
// // 			const dot_radius = formData.get('dot_radius') as string || '3';

// // 			backendFormData.append('stroke_color', stroke_color);
// // 			backendFormData.append('dot_color', dot_color);
// // 			backendFormData.append('stroke_width', stroke_width);
// // 			backendFormData.append('dot_radius', dot_radius);
// // 		}

// // 		// Forward request to backend
// // 		const backendResponse = await fetch(`${BACKEND_URL}/${action}`, {
// // 			method: 'POST',
// // 			body: backendFormData,
// // 		});

// // 		if (!backendResponse.ok) {
// // 			const errorText = await backendResponse.text();
// // 			return NextResponse.json(
// // 				{ error: `Backend error: ${errorText}` },
// // 				{ status: backendResponse.status }
// // 			);
// // 		}

// // 		if (action === 'analyze') {
// // 			// Return JSON response
// // 			const data = await backendResponse.json();
// // 			return NextResponse.json(data);
// // 		} else if (action === 'recreate') {
// // 			// Return SVG file
// // 			const svgContent = await backendResponse.text();
// // 			return new NextResponse(svgContent, {
// // 				headers: {
// // 					'Content-Type': 'image/svg+xml',
// // 				},
// // 			});
// // 		}

// // 	} catch (error) {
// // 		console.error('Error proxying to backend:', error);
// // 		return NextResponse.json(
// // 			{ error: 'Failed to process request' },
// // 			{ status: 500 }
// // 		);
// // 	}
// // }
